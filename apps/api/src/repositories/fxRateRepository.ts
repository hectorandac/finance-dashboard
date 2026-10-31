import type { ExchangeRates } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface FxRateSnapshotDocument {
  base: string;
  rates: Record<string, number>;
  fetchedAt: Date;
}

export interface FxRateSnapshot extends ExchangeRates {
  fetchedAt: Date;
}

export class FxRateRepository {
  private readonly collection: Collection<FxRateSnapshotDocument>;

  constructor(db: Db) {
    this.collection = db.collection<FxRateSnapshotDocument>("fxRateSnapshots");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ fetchedAt: -1 });
    // Cache history isn't needed long-term — purge after ~90 days.
    await this.collection.createIndex(
      { fetchedAt: 1 },
      { expireAfterSeconds: 60 * 60 * 24 * 90 },
    );
  }

  async getLatest(): Promise<FxRateSnapshot | null> {
    const doc = await this.collection.find().sort({ fetchedAt: -1 }).limit(1).next();
    return doc ? { base: doc.base, rates: doc.rates, fetchedAt: doc.fetchedAt } : null;
  }

  async save(snapshot: ExchangeRates): Promise<FxRateSnapshot> {
    const doc: FxRateSnapshotDocument = { ...snapshot, fetchedAt: new Date() };
    await this.collection.insertOne(doc);
    return doc;
  }
}
