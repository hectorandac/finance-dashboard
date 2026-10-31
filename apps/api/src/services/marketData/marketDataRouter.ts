import type { ProviderUsageRepository } from "../../repositories/providerUsageRepository.js";
import { MarketDataFetchError, type MarketDataProvider, type QuoteResult, type SymbolRef } from "./types.js";

export interface MarketDataRouterOptions {
  /** Ordered provider-id preference per market — tried in order, falling back down the list on error or cap. */
  preference: Record<string, string[]>;
  /** Daily call cap per provider id; a provider absent here is treated as uncapped. */
  dailyCaps?: Record<string, number>;
}

/**
 * Spreads quote requests across whichever providers are configured, per the
 * user's request to "source from both when there is a gap or to balance it
 * to avoid abusing the free tiers" — not just a single active provider.
 * Grouped by market, each group walks its preference list: skip a provider
 * that's unconfigured (no API key) or at its daily cap, fall through to the
 * next on a fetch error, and give up on that market for this tick (leaving
 * the cache as-is) only once every provider in the list has failed.
 */
export class MarketDataRouter {
  private readonly providersById: Map<string, MarketDataProvider>;

  constructor(
    providers: MarketDataProvider[],
    private readonly usage: ProviderUsageRepository,
    private readonly options: MarketDataRouterOptions,
  ) {
    this.providersById = new Map(providers.map((p) => [p.id, p]));
  }

  async getQuotes(symbols: SymbolRef[]): Promise<QuoteResult[]> {
    const byMarket = new Map<string, SymbolRef[]>();
    for (const s of symbols) {
      byMarket.set(s.market, [...(byMarket.get(s.market) ?? []), s]);
    }

    const results: QuoteResult[] = [];
    for (const [market, refs] of byMarket) {
      const preference = this.options.preference[market] ?? [...this.providersById.keys()];
      results.push(...(await this.fetchWithFallback(refs, preference)));
    }
    return results;
  }

  private async fetchWithFallback(refs: SymbolRef[], preference: string[]): Promise<QuoteResult[]> {
    for (const providerId of preference) {
      const provider = this.providersById.get(providerId);
      if (!provider) continue; // no API key configured for this provider

      const cap = this.options.dailyCaps?.[providerId];
      if (cap !== undefined) {
        const used = await this.usage.getTodayCount(providerId);
        if (used >= cap) continue; // near/at its free-tier cap — prefer the fallback over risking a 429
      }

      try {
        const quotes = await provider.getQuotes(refs);
        await this.usage.increment(providerId);
        return quotes;
      } catch (err) {
        if (err instanceof MarketDataFetchError) continue; // try the next provider in preference order
        throw err;
      }
    }
    return []; // every provider for this market was unavailable this tick — caller keeps serving cached quotes
  }
}
