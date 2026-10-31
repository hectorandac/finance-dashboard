import { randomUUID } from "node:crypto";
import type {
  CreateInvestmentTierRequest,
  InvestmentTier,
  UpdateInvestmentTierRequest,
} from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface InvestmentTierDocument {
  _id: string;
  ownerId: string;
  name: string;
  targetAllocationPercent: number;
  benchmarkPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

function toTier(doc: InvestmentTierDocument): InvestmentTier {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    name: doc.name,
    targetAllocationPercent: doc.targetAllocationPercent,
    benchmarkPercent: doc.benchmarkPercent,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export class InvestmentTierRepository {
  private readonly collection: Collection<InvestmentTierDocument>;

  constructor(db: Db) {
    this.collection = db.collection<InvestmentTierDocument>("investmentTiers");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1 });
  }

  async countForOwner(ownerId: string): Promise<number> {
    return this.collection.countDocuments({ ownerId });
  }

  async listForOwner(ownerId: string): Promise<InvestmentTier[]> {
    const docs = await this.collection.find({ ownerId }).sort({ name: 1 }).toArray();
    return docs.map(toTier);
  }

  async findById(ownerId: string, id: string): Promise<InvestmentTier | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toTier(doc) : null;
  }

  async findByIds(ownerId: string, ids: string[]): Promise<InvestmentTier[]> {
    const docs = await this.collection.find({ _id: { $in: ids }, ownerId }).toArray();
    return docs.map(toTier);
  }

  async seedDefaults(
    ownerId: string,
    defaults: readonly { name: string; targetAllocationPercent: number; benchmarkPercent: number }[],
  ): Promise<void> {
    if (defaults.length === 0) return;
    const now = new Date();
    await this.collection.insertMany(
      defaults.map((d) => ({
        _id: randomUUID(),
        ownerId,
        name: d.name,
        targetAllocationPercent: d.targetAllocationPercent,
        benchmarkPercent: d.benchmarkPercent,
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  async create(ownerId: string, input: CreateInvestmentTierRequest): Promise<InvestmentTier> {
    const now = new Date();
    const doc: InvestmentTierDocument = {
      _id: randomUUID(),
      ownerId,
      name: input.name,
      targetAllocationPercent: input.targetAllocationPercent,
      benchmarkPercent: input.benchmarkPercent,
      createdAt: now,
      updatedAt: now,
    };
    await this.collection.insertOne(doc);
    return toTier(doc);
  }

  async update(
    ownerId: string,
    id: string,
    patch: UpdateInvestmentTierRequest,
  ): Promise<InvestmentTier | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    if (patch.name !== undefined) $set.name = patch.name;
    if (patch.targetAllocationPercent !== undefined) $set.targetAllocationPercent = patch.targetAllocationPercent;
    if (patch.benchmarkPercent !== undefined) $set.benchmarkPercent = patch.benchmarkPercent;

    const doc = await this.collection.findOneAndUpdate(
      { _id: id, ownerId },
      { $set },
      { returnDocument: "after" },
    );
    return doc ? toTier(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }
}
