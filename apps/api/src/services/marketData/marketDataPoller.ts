import type { HoldingRepository } from "../../repositories/holdingRepository.js";
import type { MarketDataService } from "./marketDataService.js";

/**
 * Keeps the quote cache warm on its own, independent of whether anything is
 * ever reading the portfolio — this is the "I want the server to follow it
 * in real time" piece. A plain `setInterval`, not a k8s CronJob, matching
 * this repo's existing precedent of not introducing scheduling
 * infrastructure for a single periodic job (see the Ollama model pull).
 * Only ever started from index.ts's `main()`, never from `buildApp` — so no
 * timer leaks into the Fastify test harness.
 */
export class MarketDataPoller {
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly holdings: HoldingRepository,
    private readonly marketData: MarketDataService,
    private readonly intervalMinutes: number,
  ) {}

  start(): void {
    if (this.timer) return;
    void this.tick();
    this.timer = setInterval(() => void this.tick(), this.intervalMinutes * 60 * 1000);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  private async tick(): Promise<void> {
    try {
      const symbols = await this.holdings.listDistinctSymbols();
      await this.marketData.refreshAndCache(symbols);
    } catch (err) {
      console.error("[MarketDataPoller] tick failed:", err);
    }
  }
}
