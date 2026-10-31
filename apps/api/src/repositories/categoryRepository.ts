import { randomUUID } from "node:crypto";
import { Money, type Category } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface CategoryDocument {
  _id: string;
  ownerId: string;
  name: string;
  color?: string;
  monthlyBudgetTarget?: { minorUnits: number; currency: string };
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function toCategory(doc: CategoryDocument): Category {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    name: doc.name,
    ...(doc.color !== undefined && { color: doc.color }),
    ...(doc.monthlyBudgetTarget !== undefined && {
      monthlyBudgetTarget: Money.fromMinorUnits(
        doc.monthlyBudgetTarget.minorUnits,
        doc.monthlyBudgetTarget.currency,
      ),
    }),
    active: doc.active,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface NewCategoryInput {
  ownerId: string;
  name: string;
  color?: string;
  monthlyBudgetTarget?: Money;
}

export interface UpdateCategoryInput {
  name?: string;
  color?: string | null;
  monthlyBudgetTarget?: Money | null;
  active?: boolean;
}

export class CategoryRepository {
  private readonly collection: Collection<CategoryDocument>;

  constructor(db: Db) {
    this.collection = db.collection<CategoryDocument>("categories");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, active: 1 });
  }

  async countForOwner(ownerId: string): Promise<number> {
    return this.collection.countDocuments({ ownerId });
  }

  async listForOwner(ownerId: string, includeInactive = false): Promise<Category[]> {
    const query = includeInactive ? { ownerId } : { ownerId, active: true };
    const docs = await this.collection.find(query).sort({ name: 1 }).toArray();
    return docs.map(toCategory);
  }

  async findById(ownerId: string, id: string): Promise<Category | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toCategory(doc) : null;
  }

  async findByIds(ownerId: string, ids: string[]): Promise<Category[]> {
    const docs = await this.collection.find({ _id: { $in: ids }, ownerId }).toArray();
    return docs.map(toCategory);
  }

  async create(input: NewCategoryInput): Promise<Category> {
    const now = new Date();
    const doc: CategoryDocument = {
      _id: randomUUID(),
      ownerId: input.ownerId,
      name: input.name,
      ...(input.color !== undefined && { color: input.color }),
      ...(input.monthlyBudgetTarget !== undefined && {
        monthlyBudgetTarget: {
          minorUnits: input.monthlyBudgetTarget.minorUnits,
          currency: input.monthlyBudgetTarget.currency,
        },
      }),
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    await this.collection.insertOne(doc);
    return toCategory(doc);
  }

  async seedDefaults(ownerId: string, names: readonly string[]): Promise<Category[]> {
    const now = new Date();
    const docs: CategoryDocument[] = names.map((name) => ({
      _id: randomUUID(),
      ownerId,
      name,
      active: true,
      createdAt: now,
      updatedAt: now,
    }));
    if (docs.length > 0) {
      await this.collection.insertMany(docs);
    }
    return docs.map(toCategory);
  }

  async update(ownerId: string, id: string, patch: UpdateCategoryInput): Promise<Category | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    const $unset: Record<string, ""> = {};

    if (patch.name !== undefined) $set.name = patch.name;
    if (patch.active !== undefined) $set.active = patch.active;
    if (patch.color !== undefined) {
      if (patch.color === null) $unset.color = "";
      else $set.color = patch.color;
    }
    if (patch.monthlyBudgetTarget !== undefined) {
      if (patch.monthlyBudgetTarget === null) {
        $unset.monthlyBudgetTarget = "";
      } else {
        $set.monthlyBudgetTarget = {
          minorUnits: patch.monthlyBudgetTarget.minorUnits,
          currency: patch.monthlyBudgetTarget.currency,
        };
      }
    }

    const update: Record<string, unknown> = { $set };
    if (Object.keys($unset).length > 0) update.$unset = $unset;

    const doc = await this.collection.findOneAndUpdate({ _id: id, ownerId }, update, {
      returnDocument: "after",
    });
    return doc ? toCategory(doc) : null;
  }
}
