import { convertMoney, type ExchangeRates, Money } from "@finance/domain";
import type { FxRateRepository, FxRateSnapshot } from "../repositories/fxRateRepository.js";

export interface FxServiceOptions {
  apiBaseUrl: string;
  cacheTtlHours: number;
  /** Injectable for testing — defaults to the global fetch. */
  fetchImpl?: typeof fetch;
  /** The currency all rates are quoted against when fetched fresh. */
  baseCurrency?: string;
}

interface ErApiResponse {
  result: string;
  base_code: string;
  rates: Record<string, number>;
}

export class FxFetchError extends Error {}

export class FxService {
  private readonly fetchImpl: typeof fetch;
  private readonly baseCurrency: string;

  constructor(
    private readonly rates: FxRateRepository,
    private readonly options: FxServiceOptions,
  ) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.baseCurrency = options.baseCurrency ?? "USD";
  }

  /** Lazy 24h-TTL refresh: reuse the cached snapshot unless it's stale or missing. */
  async getRates(): Promise<FxRateSnapshot> {
    const cached = await this.rates.getLatest();
    if (cached && !this.isStale(cached)) {
      return cached;
    }

    try {
      return await this.refresh();
    } catch (err) {
      if (cached) return cached; // serve stale data rather than fail the request
      throw err;
    }
  }

  async convert(money: Money, targetCurrency: string): Promise<Money> {
    const snapshot = await this.getRates();
    return convertMoney(money, targetCurrency, snapshot);
  }

  private isStale(snapshot: FxRateSnapshot): boolean {
    const ageMs = Date.now() - snapshot.fetchedAt.getTime();
    return ageMs > this.options.cacheTtlHours * 60 * 60 * 1000;
  }

  private async refresh(): Promise<FxRateSnapshot> {
    const url = `${this.options.apiBaseUrl}/${this.baseCurrency}`;
    const res = await this.fetchImpl(url);
    if (!res.ok) {
      throw new FxFetchError(`FX API request failed: ${res.status}`);
    }
    const body = (await res.json()) as ErApiResponse;
    if (body.result !== "success") {
      throw new FxFetchError("FX API returned an unsuccessful result");
    }
    const snapshot: ExchangeRates = { base: body.base_code, rates: body.rates };
    return this.rates.save(snapshot);
  }
}
