import { MarketDataFetchError, type MarketDataProvider, type QuoteResult, type SymbolRef } from "./types.js";

export interface TwelveDataProviderOptions {
  apiKey: string;
  /** Injectable for testing — defaults to the global fetch. */
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}

/** Twelve Data's own suffix for non-US exchanges, appended to the bare ticker (docs.twelvedata.com). */
const MARKET_SUFFIX: Record<string, string> = {
  US: "",
  KR: ":KRX",
  JP: ":TSE",
  HK: ":HKEX",
};

interface TwelveDataQuote {
  symbol: string;
  currency?: string;
  close?: string;
  previous_close?: string;
  percent_change?: string;
}

/**
 * Best-effort against Twelve Data's published `/quote` REST shape
 * (twelvedata.com/docs#quote) — a single request batches every symbol via a
 * comma-separated `symbol` param, and the response is either one quote
 * object (single symbol) or `{ [symbol]: quote }` (multiple). No API key
 * existed to test against while writing this, so the exact field names get
 * confirmed against a real response the first time this actually runs; see
 * MarketDataRouter for how a shape mismatch here degrades (skipped, not a
 * crash) rather than taking the whole poll down.
 */
export class TwelveDataProvider implements MarketDataProvider {
  readonly id = "twelvedata";
  private readonly fetchImpl: typeof fetch;
  private readonly baseUrl: string;

  constructor(private readonly options: TwelveDataProviderOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.baseUrl = options.baseUrl ?? "https://api.twelvedata.com";
  }

  async getQuotes(symbols: SymbolRef[]): Promise<QuoteResult[]> {
    if (symbols.length === 0) return [];

    const bySuffixed = new Map(symbols.map((s) => [`${s.symbol}${MARKET_SUFFIX[s.market] ?? ""}`, s]));
    const url = `${this.baseUrl}/quote?symbol=${encodeURIComponent([...bySuffixed.keys()].join(","))}&apikey=${this.options.apiKey}`;

    let res: Response;
    try {
      res = await this.fetchImpl(url);
    } catch (err) {
      throw new MarketDataFetchError(`Twelve Data request failed: ${(err as Error).message}`, this.id);
    }
    if (res.status === 429) {
      throw new MarketDataFetchError("Twelve Data rate limit hit", this.id);
    }
    if (!res.ok) {
      throw new MarketDataFetchError(`Twelve Data request failed: ${res.status}`, this.id);
    }

    const body = (await res.json()) as TwelveDataQuote | Record<string, TwelveDataQuote>;
    const quotes: TwelveDataQuote[] =
      "symbol" in body ? [body as TwelveDataQuote] : Object.values(body as Record<string, TwelveDataQuote>);

    const results: QuoteResult[] = [];
    for (const q of quotes) {
      const ref = bySuffixed.get(q.symbol);
      const price = Number(q.close ?? q.previous_close);
      if (!ref || !q.currency || !Number.isFinite(price)) continue;
      results.push({
        symbol: ref.symbol,
        market: ref.market,
        price,
        currency: q.currency,
        ...(q.percent_change !== undefined && { changePercent: Number(q.percent_change) }),
      });
    }
    return results;
  }
}
