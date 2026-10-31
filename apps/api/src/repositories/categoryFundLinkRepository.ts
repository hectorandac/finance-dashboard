import { randomUUID } from "node:crypto";
import type { CategoryFundLink, UpdateCategoryFundLinkRequest } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface CategoryFundLinkDocument {
  _id: string;
  ownerId: string;
  categoryId: string;
  fundId: string;
  contributionPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

function toLink(doc: CategoryFundLinkDocument): CategoryFundLink {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    categoryId: doc.categoryId,
    fundId: doc.fundId,
    contributionPercent: doc.contributionPercent,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export class CategoryFundLinkRepository {
  private readonly collection: Collection<CategoryFundLinkDocument>;

  constructor(db: Db) {
    this.collection = db.collection<CategoryFundLinkDocument>("categoryFundLinks");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ fundId: 1 });
    await this.collection.createIndex({ ownerId: 1 });
    await this.collection.createIndex({ ownerId: 1, categoryId: 1, fundId: 1 }, { unique: true });
    // Older deployments have a unique index on categoryId alone, from when a
    // category could link to at most one fund — drop it so many-to-many
    // links (multiple funds per category) can be inserted.
    try {
      await this.collection.dropIndex("categoryId_1");
    } catch {
      // Already absent (fresh database) — nothing to drop.
    }
  }

  async listForOwner(ownerId: string): Promise<CategoryFundLink[]> {
    const docs = await this.collection.find({ ownerId }).toArray();
    return docs.map(toLink);
  }

  async findAllByCategoryId(ownerId: string, categoryId: string): Promise<CategoryFundLink[]> {
    const docs = await this.collection.find({ ownerId, categoryId }).toArray();
    return docs.map(toLink);
  }

  async findById(ownerId: string, id: string): Promise<CategoryFundLink | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toLink(doc) : null;
  }

  /**
   * Dragging an edge onto a (category, fund) pair that already exists just
   * updates its percentage; dragging onto a new fund adds another link
   * alongside the category's existing ones (many-to-many).
   */
  async setLink(
    ownerId: string,
    input: { categoryId: string; fundId: string; contributionPercent: number },
  ): Promise<CategoryFundLink> {
    const now = new Date();
    const doc = await this.collection.findOneAndUpdate(
      { ownerId, categoryId: input.categoryId, fundId: input.fundId },
      {
        $set: { contributionPercent: input.contributionPercent, updatedAt: now },
        $setOnInsert: {
          _id: randomUUID(),
          ownerId,
          categoryId: input.categoryId,
          fundId: input.fundId,
          createdAt: now,
        },
      },
      { upsert: true, returnDocument: "after" },
    );
    // findOneAndUpdate with upsert always returns the resulting document.
    return toLink(doc!);
  }

  async update(
    ownerId: string,
    id: string,
    patch: UpdateCategoryFundLinkRequest,
  ): Promise<CategoryFundLink | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    if (patch.fundId !== undefined) $set.fundId = patch.fundId;
    if (patch.contributionPercent !== undefined) $set.contributionPercent = patch.contributionPercent;

    const doc = await this.collection.findOneAndUpdate(
      { _id: id, ownerId },
      { $set },
      { returnDocument: "after" },
    );
    return doc ? toLink(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }

  async deleteByFundId(ownerId: string, fundId: string): Promise<void> {
    await this.collection.deleteMany({ ownerId, fundId });
  }

  async deleteByCategoryId(ownerId: string, categoryId: string): Promise<void> {
    await this.collection.deleteMany({ ownerId, categoryId });
  }
}
