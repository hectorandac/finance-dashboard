import { randomUUID } from "node:crypto";
import { Money, type LocalExpenseSyncCategoryEntry, type LocalExpenseSyncDraft } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface LocalExpenseSyncCategoryEntryDocument {
  categoryId: string;
  amount: { minorUnits: number; currency: string };
}

interface LocalExpenseSyncDraftDocument {
  _id: string;
  ownerId: string;
  month: string;
  categoryEntries: LocalExpenseSyncCategoryEntryDocument[];
  syncedAt: Date;
}

function toDraft(doc: LocalExpenseSyncDraftDocument): LocalExpenseSyncDraft {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    month: doc.month,
    categoryEntries: doc.categoryEntries.map((entry) => ({
      categoryId: entry.categoryId,
      amount: Money.fromMinorUnits(entry.amount.minorUnits, entry.amount.currency),
    })),
    syncedAt: doc.syncedAt,
  };
}

export class LocalExpenseSyncRepository {
  private readonly collection: Collection<LocalExpenseSyncDraftDocument>;

  constructor(db: Db) {
    this.collection = db.collection<LocalExpenseSyncDraftDocument>("localExpenseSyncDrafts");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, month: 1 }, { unique: true });
  }

  async upsert(
    ownerId: string,
    month: string,
    categoryEntries: LocalExpenseSyncCategoryEntry[],
  ): Promise<LocalExpenseSyncDraft> {
    const storedEntries: LocalExpenseSyncCategoryEntryDocument[] = categoryEntries.map((entry) => ({
      categoryId: entry.categoryId,
      amount: { minorUnits: entry.amount.minorUnits, currency: entry.amount.currency },
    }));

    const doc = await this.collection.findOneAndUpdate(
      { ownerId, month },
      {
        $set: { categoryEntries: storedEntries, syncedAt: new Date() },
        $setOnInsert: { _id: randomUUID(), ownerId, month },
      },
      { upsert: true, returnDocument: "after" },
    );
    return toDraft(doc!);
  }

  async getForOwnerAndMonth(ownerId: string, month: string): Promise<LocalExpenseSyncDraft | null> {
    const doc = await this.collection.findOne({ ownerId, month });
    return doc ? toDraft(doc) : null;
  }
}
