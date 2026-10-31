import type { Fund } from "@finance/domain";
import type { CategoryFundLinkRepository } from "../repositories/categoryFundLinkRepository.js";
import type { FundRepository } from "../repositories/fundRepository.js";
import type { MonthlyCloseRepository } from "../repositories/monthlyCloseRepository.js";

export class FundService {
  constructor(
    private readonly funds: FundRepository,
    private readonly links: CategoryFundLinkRepository,
    private readonly monthlyCloses: MonthlyCloseRepository,
  ) {}

  listForOwner(ownerId: string): Promise<Fund[]> {
    return this.funds.listForOwner(ownerId);
  }

  create(ownerId: string, name: string): Promise<Fund> {
    return this.funds.create(ownerId, name);
  }

  update(ownerId: string, id: string, name: string): Promise<Fund | null> {
    return this.funds.update(ownerId, id, name);
  }

  /** Deleting a fund also removes any category links pointing at it, so none dangle. */
  async delete(ownerId: string, id: string): Promise<boolean> {
    const deleted = await this.funds.delete(ownerId, id);
    if (deleted) {
      await this.links.deleteByFundId(ownerId, id);
    }
    return deleted;
  }

  /** Balance is derived from allocation history, never hand-edited. */
  getBalance(ownerId: string, fundId: string): Promise<{ minorUnits: number; currency: string }[]> {
    return this.monthlyCloses.sumFundAllocations(ownerId, fundId);
  }

  getHistory(ownerId: string, fundId: string) {
    return this.monthlyCloses.listFundHistory(ownerId, fundId);
  }
}
