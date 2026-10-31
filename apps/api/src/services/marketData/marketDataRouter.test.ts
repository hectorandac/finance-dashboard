import { describe, expect, it, vi } from "vitest";
import type { ProviderUsageRepository } from "../../repositories/providerUsageRepository.js";
import { MarketDataRouter } from "./marketDataRouter.js";
import { MarketDataFetchError, type MarketDataProvider, type QuoteResult, type SymbolRef } from "./types.js";

class FakeUsageRepository {
  private counts = new Map<string, number>();
  async getTodayCount(providerId: string): Promise<number> {
    return this.counts.get(providerId) ?? 0;
  }
  async increment(providerId: string): Promise<void> {
    this.counts.set(providerId, (this.counts.get(providerId) ?? 0) + 1);
  }
}

function fakeUsage(): ProviderUsageRepository {
  return new FakeUsageRepository() as unknown as ProviderUsageRepository;
}

function provider(id: string, impl: (symbols: SymbolRef[]) => Promise<QuoteResult[]>): MarketDataProvider {
  return { id, getQuotes: impl };
}

describe("MarketDataRouter", () => {
  it("uses the first preferred provider for a market when it succeeds", async () => {
    const primary = provider("itick", async (symbols) =>
      symbols.map((s) => ({ ...s, price: 100, currency: "KRW" })),
    );
    const fallback = provider("twelvedata", async () => {
      throw new Error("should not be called — primary succeeded");
    });
    const router = new MarketDataRouter([primary, fallback], fakeUsage(), {
      preference: { KR: ["itick", "twelvedata"] },
    });

    const results = await router.getQuotes([{ symbol: "005930", market: "KR" }]);
    expect(results).toEqual([{ symbol: "005930", market: "KR", price: 100, currency: "KRW" }]);
  });

  it("falls back to the next provider when the preferred one throws a fetch error", async () => {
    const primary = provider("itick", async () => {
      throw new MarketDataFetchError("down", "itick");
    });
    const fallback = provider("twelvedata", async (symbols) =>
      symbols.map((s) => ({ ...s, price: 200, currency: "USD" })),
    );
    const router = new MarketDataRouter([primary, fallback], fakeUsage(), {
      preference: { US: ["itick", "twelvedata"] },
    });

    const results = await router.getQuotes([{ symbol: "AAPL", market: "US" }]);
    expect(results[0]?.price).toBe(200);
  });

  it("skips a provider already at its configured daily cap, without calling it", async () => {
    const usage = fakeUsage();
    await usage.increment("twelvedata"); // already used its one allowed call today

    const primaryCalls = vi.fn(async () => {
      throw new Error("should be skipped — over cap");
    });
    const primary: MarketDataProvider = { id: "twelvedata", getQuotes: primaryCalls };
    const fallback = provider("itick", async (symbols) => symbols.map((s) => ({ ...s, price: 50, currency: "USD" })));

    const router = new MarketDataRouter([primary, fallback], usage, {
      preference: { US: ["twelvedata", "itick"] },
      dailyCaps: { twelvedata: 1 },
    });

    const results = await router.getQuotes([{ symbol: "AAPL", market: "US" }]);
    expect(primaryCalls).not.toHaveBeenCalled();
    expect(results[0]?.price).toBe(50);
  });

  it("returns nothing for a market when every configured provider fails, without throwing", async () => {
    const primary = provider("itick", async () => {
      throw new MarketDataFetchError("down", "itick");
    });
    const router = new MarketDataRouter([primary], fakeUsage(), { preference: { KR: ["itick"] } });

    const results = await router.getQuotes([{ symbol: "005930", market: "KR" }]);
    expect(results).toEqual([]);
  });

  it("skips a provider that isn't configured (no API key, so it's absent from the providers list)", async () => {
    const fallback = provider("itick", async (symbols) =>
      symbols.map((s) => ({ ...s, price: 300, currency: "USD" })),
    );
    // twelvedata is preferred but was never constructed (no key) — falls straight to itick.
    const router = new MarketDataRouter([fallback], fakeUsage(), {
      preference: { US: ["twelvedata", "itick"] },
    });

    const results = await router.getQuotes([{ symbol: "AAPL", market: "US" }]);
    expect(results[0]?.price).toBe(300);
  });
});
