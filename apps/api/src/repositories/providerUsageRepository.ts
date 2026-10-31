import type { Collection, Db } from "mongodb";

interface ProviderUsageDocument {
  _id: string; // `${providerId}:${date}` (date = YYYY-MM-DD, UTC)
  providerId: string;
  date: string;
  count: number;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * A simple per-provider, per-UTC-day call counter — backs MarketDataRouter's
 * "don't blow past a free-tier daily cap" check. Deliberately coarse (a
 * batched multi-symbol request still counts once, matching how providers
 * bill it) rather than tracking individual request weights.
 */
export class ProviderUsageRepository {
  private readonly collection: Collection<ProviderUsageDocument>;

  constructor(db: Db) {
    this.collection = db.collection<ProviderUsageDocument>("marketDataProviderUsage");
  }

  async ensureIndexes(): Promise<void> {
    // `date` is a plain YYYY-MM-DD string (not a BSON Date), so a TTL index
    // isn't applicable here — this collection stays tiny (one row per
    // provider per day) regardless, so no expiry is needed.
    await this.collection.createIndex({ providerId: 1, date: 1 }, { unique: true });
  }

  async getTodayCount(providerId: string): Promise<number> {
    const doc = await this.collection.findOne({ providerId, date: today() });
    return doc?.count ?? 0;
  }

  async increment(providerId: string): Promise<void> {
    await this.collection.updateOne(
      { providerId, date: today() },
      { $inc: { count: 1 }, $setOnInsert: { _id: `${providerId}:${today()}` } },
      { upsert: true },
    );
  }
}
