import { computeDriftSignal, trailingAverage, type DriftSignal } from "@finance/domain";
import type { AssetRepository } from "../repositories/assetRepository.js";
import type { InvestmentTierRepository } from "../repositories/investmentTierRepository.js";
import type { PerformanceEntryRepository } from "../repositories/performanceEntryRepository.js";

export interface AssetDashboardEntry {
  assetId: string;
  assetName: string;
  tierId: string;
  tierName: string;
  benchmarkPercent: number;
  trailingAveragePercent: number | null;
  driftSignal: DriftSignal | null;
}

export class InvestmentDashboardService {
  constructor(
    private readonly tiers: InvestmentTierRepository,
    private readonly assets: AssetRepository,
    private readonly performanceEntries: PerformanceEntryRepository,
  ) {}

  async getDashboard(ownerId: string): Promise<AssetDashboardEntry[]> {
    const [tiers, assets] = await Promise.all([
      this.tiers.listForOwner(ownerId),
      this.assets.listForOwner(ownerId),
    ]);
    const tierById = new Map(tiers.map((t) => [t.id, t]));

    const entries: AssetDashboardEntry[] = [];
    for (const asset of assets) {
      const tier = tierById.get(asset.tierId);
      if (!tier) continue;
      const history = await this.performanceEntries.listForAsset(ownerId, asset.id);
      const percents = history.map((h) => h.performancePercent).reverse(); // oldest-first for trailing window
      const avg = trailingAverage(percents);
      entries.push({
        assetId: asset.id,
        assetName: asset.name,
        tierId: tier.id,
        tierName: tier.name,
        benchmarkPercent: tier.benchmarkPercent,
        trailingAveragePercent: avg,
        driftSignal: avg === null ? null : computeDriftSignal(avg, tier.benchmarkPercent),
      });
    }
    return entries;
  }
}
