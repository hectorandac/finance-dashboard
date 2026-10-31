import { randomUUID } from "node:crypto";
import type { Fund } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface FundDocument {
  _id: string;
  ownerId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

function toFund(doc: FundDocument): Fund {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    name: doc.name,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export class FundRepository {
  private readonly collection: Collection<FundDocument>;

  constructor(db: Db) {
    this.collection = db.collection<FundDocument>("funds");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1 });
  }

  async listForOwner(ownerId: string): Promise<Fund[]> {
    const docs = await this.collection.find({ ownerId }).sort({ name: 1 }).toArray();
    return docs.map(toFund);
  }

  async findById(ownerId: string, id: string): Promise<Fund | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toFund(doc) : null;
  }

  async create(ownerId: string, name: string): Promise<Fund> {
    const now = new Date();
    const doc: FundDocument = { _id: randomUUID(), ownerId, name, createdAt: now, updatedAt: now };
    await this.collection.insertOne(doc);
    return toFund(doc);
  }

  async update(ownerId: string, id: string, name: string): Promise<Fund | null> {
    const doc = await this.collection.findOneAndUpdate(
      { _id: id, ownerId },
      { $set: { name, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    return doc ? toFund(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }
}
