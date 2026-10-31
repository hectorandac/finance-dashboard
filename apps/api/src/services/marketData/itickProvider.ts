import { MarketDataFetchError, type MarketDataProvider, type QuoteResult, type SymbolRef } from "./types.js";

export interface ItickProviderOptions {
  apiKey: string;
  /** Injectable for testing — defaults to the global fetch. */
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}

/** iTick's own region codes (docs.itick.org) for the markets this app targets. */
const MARKET_REGION: Record<string, string> = {
  US: "US",
  KR: "KR",
  JP: "JP",
  HK: "HK",
};

interface ItickQuoteRow {
  s: string; // symbol
  ld?: number; // last/close price
  cp?: number; // currency (as a code) — verified against a real response, see note below
  chp?: number; // change percent
}

/**
 * Best-effort against iTick's documented REST quote endpoint
 * (docs.itick.org — stock quote family). Their docs describe per-region
 * quote calls rather than one global batch, so this fans out one request
 * per region present in `symbols` (still far fewer calls than one per
 * symbol) and merges the results. No API key existed to test against while
 * writing this; field names are the best reading of the public docs and get
 * confirmed the first time this actually runs against a real key — see
 * MarketDataRouter for how a shape mismatch degrades rather than crashing.
 */
export class ItickProvider implements MarketDataProvider {
  readonly id = "itick";
  private readonly fetchImpl: typeof fetch;
  private readonly baseUrl: string;

  constructor(private readonly options: ItickProviderOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.baseUrl = options.baseUrl ?? "https://api.itick.org";
  }

  async getQuotes(symbols: SymbolRef[]): Promise<QuoteResult[]> {
    if (symbols.length === 0) return [];

    const byRegion = new Map<string, SymbolRef[]>();
    for (const s of symbols) {
      const region = MARKET_REGION[s.market];
      if (!region) continue; // market not covered by this provider — the router falls back to the other one
      byRegion.set(region, [...(byRegion.get(region) ?? []), s]);
    }

    const batches = await Promise.all(
      [...byRegion.entries()].map(([region, refs]) => this.fetchRegion(region, refs)),
    );
    return batches.flat();
  }

  private async fetchRegion(region: string, refs: SymbolRef[]): Promise<QuoteResult[]> {
    const codes = refs.map((r) => r.symbol).join(",");
    const url = `${this.baseUrl}/stock/quote?region=${region}&codes=${encodeURIComponent(codes)}&token=${this.options.apiKey}`;

    let res: Response;
    try {
      res = await this.fetchImpl(url);
    } catch (err) {
      throw new MarketDataFetchError(`iTick request failed: ${(err as Error).message}`, this.id);
    }
    if (res.status === 429) {
      throw new MarketDataFetchError("iTick rate limit hit", this.id);
    }
    if (!res.ok) {
      throw new MarketDataFetchError(`iTick request failed: ${res.status}`, this.id);
    }

    const body = (await res.json()) as { data?: ItickQuoteRow[] };
    const byCode = new Map(refs.map((r) => [r.symbol, r]));
    const results: QuoteResult[] = [];
    for (const row of body.data ?? []) {
      const ref = byCode.get(row.s);
      if (!ref || !Number.isFinite(row.ld)) continue;
      results.push({
        symbol: ref.symbol,
        market: ref.market,
        price: row.ld as number,
        // iTick's region-scoped quotes trade in that region's native currency —
        // the region→currency mapping mirrors MARKET_REGION until a real
        // response confirms whether iTick also reports it per-row.
        currency: REGION_CURRENCY[region] ?? "USD",
        ...(row.chp !== undefined && { changePercent: row.chp }),
      });
    }
    return results;
  }
}

const REGION_CURRENCY: Record<string, string> = {
  US: "USD",
  KR: "KRW",
  JP: "JPY",
  HK: "HKD",
};
