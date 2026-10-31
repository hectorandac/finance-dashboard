import { moneyFromInput, type LocalExpenseSyncDraft, type PutLocalExpenseSyncRequest } from "@finance/domain";
import type { LocalExpenseSyncRepository } from "../repositories/localExpenseSyncRepository.js";

export class LocalExpenseSyncService {
  constructor(private readonly repo: LocalExpenseSyncRepository) {}

  async sync(ownerId: string, month: string, input: PutLocalExpenseSyncRequest): Promise<LocalExpenseSyncDraft> {
    const categoryEntries = input.categoryEntries.map((entry) => ({
      categoryId: entry.categoryId,
      amount: moneyFromInput(entry.amount),
    }));
    return this.repo.upsert(ownerId, month, categoryEntries);
  }

  async getForMonth(ownerId: string, month: string): Promise<LocalExpenseSyncDraft | null> {
    return this.repo.getForOwnerAndMonth(ownerId, month);
  }
}
