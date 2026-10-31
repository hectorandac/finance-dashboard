import type {
  Asset,
  CreateAssetRequest,
  CreatePerformanceEntryRequest,
  PerformanceEntry,
  UpdateAssetRequest,
} from "@finance/domain";
import type { AssetRepository } from "../repositories/assetRepository.js";
import type { InvestmentTierRepository } from "../repositories/investmentTierRepository.js";
import type { PerformanceEntryRepository } from "../repositories/performanceEntryRepository.js";

export class InvestmentValidationError extends Error {}

export class AssetService {
  constructor(
    private readonly assets: AssetRepository,
    private readonly tiers: InvestmentTierRepository,
    private readonly performanceEntries: PerformanceEntryRepository,
  ) {}

  listForOwner(ownerId: string): Promise<Asset[]> {
    return this.assets.listForOwner(ownerId);
  }

  async create(ownerId: string, input: CreateAssetRequest): Promise<Asset> {
    const tier = await this.tiers.findById(ownerId, input.tierId);
    if (!tier) throw new InvestmentValidationError("Investment tier not found for this owner");
    return this.assets.create({
      ownerId,
      tierId: input.tierId,
      name: input.name,
      ...(input.descriptionMarkdown !== undefined && { descriptionMarkdown: input.descriptionMarkdown }),
      externalLinks: input.externalLinks,
    });
  }

  async update(ownerId: string, id: string, patch: UpdateAssetRequest): Promise<Asset | null> {
    if (patch.tierId !== undefined) {
      const tier = await this.tiers.findById(ownerId, patch.tierId);
      if (!tier) throw new InvestmentValidationError("Investment tier not found for this owner");
    }
    return this.assets.update(ownerId, id, patch);
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const deleted = await this.assets.delete(ownerId, id);
    if (deleted) {
      await this.performanceEntries.deleteForAsset(ownerId, id);
    }
    return deleted;
  }

  async recordPerformance(
    ownerId: string,
    assetId: string,
    input: CreatePerformanceEntryRequest,
  ): Promise<PerformanceEntry> {
    const asset = await this.assets.findById(ownerId, assetId);
    if (!asset) throw new InvestmentValidationError("Asset not found for this owner");
    return this.performanceEntries.upsert(ownerId, assetId, input);
  }

  getPerformanceHistory(ownerId: string, assetId: string): Promise<PerformanceEntry[]> {
    return this.performanceEntries.listForAsset(ownerId, assetId);
  }
}
