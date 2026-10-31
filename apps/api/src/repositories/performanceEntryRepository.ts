import { randomUUID } from "node:crypto";
import type { CreatePerformanceEntryRequest, PerformanceEntry } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface PerformanceEntryDocument {
  _id: string;
  ownerId: string;
  assetId: string;
  month: string;
  performancePercent: number;
  note?: string;
  createdAt: Date;
}

function toEntry(doc: PerformanceEntryDocument): PerformanceEntry {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    assetId: doc.assetId,
    month: doc.month,
    performancePercent: doc.performancePercent,
    ...(doc.note !== undefined && { note: doc.note }),
    createdAt: doc.createdAt,
  };
}

export class PerformanceEntryRepository {
  private readonly collection: Collection<PerformanceEntryDocument>;

  constructor(db: Db) {
    this.collection = db.collection<PerformanceEntryDocument>("performanceEntries");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ assetId: 1, month: 1 }, { unique: true });
  }

  async listForAsset(ownerId: string, assetId: string): Promise<PerformanceEntry[]> {
    const docs = await this.collection.find({ ownerId, assetId }).sort({ month: -1 }).toArray();
    return docs.map(toEntry);
  }

  /** One entry per asset per month — re-submitting the same month overwrites it. */
  async upsert(
    ownerId: string,
    assetId: string,
    input: CreatePerformanceEntryRequest,
  ): Promise<PerformanceEntry> {
    const now = new Date();
    const doc = await this.collection.findOneAndUpdate(
      { ownerId, assetId, month: input.month },
      {
        $set: {
          performancePercent: input.performancePercent,
          ...(input.note !== undefined && { note: input.note }),
        },
        $setOnInsert: { _id: randomUUID(), ownerId, assetId, month: input.month, createdAt: now },
      },
      { upsert: true, returnDocument: "after" },
    );
    return toEntry(doc!);
  }

  async deleteForAsset(ownerId: string, assetId: string): Promise<void> {
    await this.collection.deleteMany({ ownerId, assetId });
  }
}
