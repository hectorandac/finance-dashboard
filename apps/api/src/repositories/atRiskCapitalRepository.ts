import { randomUUID } from "node:crypto";
import {
  Money,
  type AtRiskCapitalEntry,
  type AtRiskCapitalStatus,
  type UpdateAtRiskCapitalEntryRequest,
} from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface AtRiskCapitalDocument {
  _id: string;
  ownerId: string;
  description: string;
  principal: { minorUnits: number; currency: string };
  dateLent: Date;
  counterparty?: string;
  status: AtRiskCapitalStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

function toEntry(doc: AtRiskCapitalDocument): AtRiskCapitalEntry {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    description: doc.description,
    principal: Money.fromMinorUnits(doc.principal.minorUnits, doc.principal.currency),
    dateLent: doc.dateLent,
    ...(doc.counterparty !== undefined && { counterparty: doc.counterparty }),
    status: doc.status,
    ...(doc.notes !== undefined && { notes: doc.notes }),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface NewAtRiskCapitalInput {
  ownerId: string;
  description: string;
  principal: Money;
  dateLent: Date;
  counterparty?: string;
  notes?: string;
}

export class AtRiskCapitalRepository {
  private readonly collection: Collection<AtRiskCapitalDocument>;

  constructor(db: Db) {
    this.collection = db.collection<AtRiskCapitalDocument>("atRiskCapitalEntries");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, status: 1 });
  }

  async listForOwner(ownerId: string): Promise<AtRiskCapitalEntry[]> {
    const docs = await this.collection.find({ ownerId }).sort({ dateLent: -1 }).toArray();
    return docs.map(toEntry);
  }

  /** Sums outstanding principal by currency (returned/written-off entries are excluded). */
  async sumOutstandingByCurrency(ownerId: string): Promise<{ minorUnits: number; currency: string }[]> {
    const results = await this.collection
      .aggregate<{ _id: string; total: number }>([
        { $match: { ownerId, status: "outstanding" } },
        { $group: { _id: "$principal.currency", total: { $sum: "$principal.minorUnits" } } },
      ])
      .toArray();
    return results.map((r) => ({ currency: r._id, minorUnits: r.total }));
  }

  async create(input: NewAtRiskCapitalInput): Promise<AtRiskCapitalEntry> {
    const now = new Date();
    const doc: AtRiskCapitalDocument = {
      _id: randomUUID(),
      ownerId: input.ownerId,
      description: input.description,
      principal: { minorUnits: input.principal.minorUnits, currency: input.principal.currency },
      dateLent: input.dateLent,
      ...(input.counterparty !== undefined && { counterparty: input.counterparty }),
      status: "outstanding",
      ...(input.notes !== undefined && { notes: input.notes }),
      createdAt: now,
      updatedAt: now,
    };
    await this.collection.insertOne(doc);
    return toEntry(doc);
  }

  async update(
    ownerId: string,
    id: string,
    patch: UpdateAtRiskCapitalEntryRequest,
  ): Promise<AtRiskCapitalEntry | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    const $unset: Record<string, ""> = {};

    if (patch.description !== undefined) $set.description = patch.description;
    if (patch.status !== undefined) $set.status = patch.status;
    if (patch.counterparty !== undefined) {
      if (patch.counterparty === null) $unset.counterparty = "";
      else $set.counterparty = patch.counterparty;
    }
    if (patch.notes !== undefined) {
      if (patch.notes === null) $unset.notes = "";
      else $set.notes = patch.notes;
    }

    const update: Record<string, unknown> = { $set };
    if (Object.keys($unset).length > 0) update.$unset = $unset;

    const doc = await this.collection.findOneAndUpdate({ _id: id, ownerId }, update, {
      returnDocument: "after",
    });
    return doc ? toEntry(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }
}
