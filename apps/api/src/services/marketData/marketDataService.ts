import type { Quote } from "@finance/domain";
import type { QuoteCacheRepository } from "../../repositories/quoteCacheRepository.js";
import type { MarketDataRouter } from "./marketDataRouter.js";
import type { SymbolRef } from "./types.js";

export interface CachedQuote extends Quote {
  /** True once the cached quote is older than 2x the poll interval — a display concern, not a reason to withhold it. */
  stale: boolean;
}

export class MarketDataService {
  constructor(
    private readonly router: MarketDataRouter,
    private readonly cache: QuoteCacheRepository,
    private readonly staleAfterMs: number,
  ) {}

  /** Called by the poller — fetches fresh quotes and overwrites the cache. Never throws; a failed fetch just leaves the cache untouched. */
  async refreshAndCache(symbols: SymbolRef[]): Promise<void> {
    if (symbols.length === 0) return;
    const results = await this.router.getQuotes(symbols);
    if (results.length === 0) return;
    const asOf = new Date();
    await this.cache.upsertMany(results.map((r) => ({ ...r, asOf })));
  }

  /** Called at request time — always cache-only, never triggers a live fetch (that's the poller's job). */
  async getCachedQuotes(symbols: SymbolRef[]): Promise<CachedQuote[]> {
    const quotes = await this.cache.getMany(symbols);
    const now = Date.now();
    return quotes.map((q) => ({ ...q, stale: now - q.asOf.getTime() > this.staleAfterMs }));
  }
}
