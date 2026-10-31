import {
  DEFAULT_INVESTMENT_TIERS,
  type CreateInvestmentTierRequest,
  type InvestmentTier,
  type UpdateInvestmentTierRequest,
} from "@finance/domain";
import type { AssetRepository } from "../repositories/assetRepository.js";
import type { InvestmentTierRepository } from "../repositories/investmentTierRepository.js";
import type { PerformanceEntryRepository } from "../repositories/performanceEntryRepository.js";

export class InvestmentTierService {
  constructor(
    private readonly tiers: InvestmentTierRepository,
    private readonly assets: AssetRepository,
    private readonly performanceEntries: PerformanceEntryRepository,
  ) {}

  /** Seeds Risky/Mid-Risk/No-Risk the first time an owner has no tiers. */
  async listForOwner(ownerId: string): Promise<InvestmentTier[]> {
    const count = await this.tiers.countForOwner(ownerId);
    if (count === 0) {
      await this.tiers.seedDefaults(ownerId, DEFAULT_INVESTMENT_TIERS);
    }
    return this.tiers.listForOwner(ownerId);
  }

  create(ownerId: string, input: CreateInvestmentTierRequest): Promise<InvestmentTier> {
    return this.tiers.create(ownerId, input);
  }

  update(
    ownerId: string,
    id: string,
    patch: UpdateInvestmentTierRequest,
  ): Promise<InvestmentTier | null> {
    return this.tiers.update(ownerId, id, patch);
  }

  /** Deleting a tier also removes its assets and their performance history. */
  async delete(ownerId: string, id: string): Promise<boolean> {
    const deleted = await this.tiers.delete(ownerId, id);
    if (deleted) {
      const assets = await this.assets.listForTier(ownerId, id);
      for (const asset of assets) {
        await this.performanceEntries.deleteForAsset(ownerId, asset.id);
        await this.assets.delete(ownerId, asset.id);
      }
    }
    return deleted;
  }
}
