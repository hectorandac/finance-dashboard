import { randomUUID } from "node:crypto";
import { Money, type AssetType, type Holding } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface HoldingDocument {
  _id: string;
  ownerId: string;
  symbol: string;
  market: string;
  assetType: AssetType;
  name?: string;
  quantity: number;
  costBasis: { minorUnits: number; currency: string };
  createdAt: Date;
  updatedAt: Date;
}

function toHolding(doc: HoldingDocument): Holding {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    symbol: doc.symbol,
    market: doc.market,
    assetType: doc.assetType,
    ...(doc.name !== undefined && { name: doc.name }),
    quantity: doc.quantity,
    costBasis: Money.fromMinorUnits(doc.costBasis.minorUnits, doc.costBasis.currency),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface NewHoldingInput {
  ownerId: string;
  symbol: string;
  market: string;
  assetType: AssetType;
  name?: string;
  quantity: number;
  costBasis: Money;
}

export interface UpdateHoldingInput {
  symbol?: string;
  market?: string;
  assetType?: AssetType;
  name?: string | null;
  quantity?: number;
  costBasis?: Money;
}

export class HoldingRepository {
  private readonly collection: Collection<HoldingDocument>;

  constructor(db: Db) {
    this.collection = db.collection<HoldingDocument>("holdings");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1 });
  }

  async listForOwner(ownerId: string): Promise<Holding[]> {
    const docs = await this.collection.find({ ownerId }).sort({ symbol: 1 }).toArray();
    return docs.map(toHolding);
  }

  async findById(ownerId: string, id: string): Promise<Holding | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toHolding(doc) : null;
  }

  /** Every distinct symbol/market pair across all owners — feeds the market-data poller (single shared quote cache, not per-owner). */
  async listDistinctSymbols(): Promise<{ symbol: string; market: string }[]> {
    const docs = await this.collection
      .aggregate<{ _id: { symbol: string; market: string } }>([
        { $group: { _id: { symbol: "$symbol", market: "$market" } } },
      ])
      .toArray();
    return docs.map((d) => d._id);
  }

  async create(input: NewHoldingInput): Promise<Holding> {
    const now = new Date();
    const doc: HoldingDocument = {
      _id: randomUUID(),
      ownerId: input.ownerId,
      symbol: input.symbol,
      market: input.market,
      assetType: input.assetType,
      ...(input.name !== undefined && { name: input.name }),
      quantity: input.quantity,
      costBasis: { minorUnits: input.costBasis.minorUnits, currency: input.costBasis.currency },
      createdAt: now,
      updatedAt: now,
    };
    await this.collection.insertOne(doc);
    return toHolding(doc);
  }

  async update(ownerId: string, id: string, patch: UpdateHoldingInput): Promise<Holding | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    const $unset: Record<string, ""> = {};

    if (patch.symbol !== undefined) $set.symbol = patch.symbol;
    if (patch.market !== undefined) $set.market = patch.market;
    if (patch.assetType !== undefined) $set.assetType = patch.assetType;
    if (patch.quantity !== undefined) $set.quantity = patch.quantity;
    if (patch.costBasis !== undefined) {
      $set.costBasis = { minorUnits: patch.costBasis.minorUnits, currency: patch.costBasis.currency };
    }
    if (patch.name !== undefined) {
      if (patch.name === null) $unset.name = "";
      else $set.name = patch.name;
    }

    const update: Record<string, unknown> = { $set };
    if (Object.keys($unset).length > 0) update.$unset = $unset;

    const doc = await this.collection.findOneAndUpdate({ _id: id, ownerId }, update, {
      returnDocument: "after",
    });
    return doc ? toHolding(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }
}
