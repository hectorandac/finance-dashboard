import { randomUUID } from "node:crypto";
import type { Asset, UpdateAssetRequest } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface AssetDocument {
  _id: string;
  ownerId: string;
  tierId: string;
  name: string;
  descriptionMarkdown?: string;
  externalLinks: string[];
  createdAt: Date;
  updatedAt: Date;
}

function toAsset(doc: AssetDocument): Asset {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    tierId: doc.tierId,
    name: doc.name,
    ...(doc.descriptionMarkdown !== undefined && { descriptionMarkdown: doc.descriptionMarkdown }),
    externalLinks: doc.externalLinks,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export interface NewAssetInput {
  ownerId: string;
  tierId: string;
  name: string;
  descriptionMarkdown?: string;
  externalLinks: string[];
}

export class AssetRepository {
  private readonly collection: Collection<AssetDocument>;

  constructor(db: Db) {
    this.collection = db.collection<AssetDocument>("assets");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, tierId: 1 });
  }

  async listForOwner(ownerId: string): Promise<Asset[]> {
    const docs = await this.collection.find({ ownerId }).sort({ name: 1 }).toArray();
    return docs.map(toAsset);
  }

  async listForTier(ownerId: string, tierId: string): Promise<Asset[]> {
    const docs = await this.collection.find({ ownerId, tierId }).sort({ name: 1 }).toArray();
    return docs.map(toAsset);
  }

  async findById(ownerId: string, id: string): Promise<Asset | null> {
    const doc = await this.collection.findOne({ _id: id, ownerId });
    return doc ? toAsset(doc) : null;
  }

  async create(input: NewAssetInput): Promise<Asset> {
    const now = new Date();
    const doc: AssetDocument = {
      _id: randomUUID(),
      ownerId: input.ownerId,
      tierId: input.tierId,
      name: input.name,
      ...(input.descriptionMarkdown !== undefined && { descriptionMarkdown: input.descriptionMarkdown }),
      externalLinks: input.externalLinks,
      createdAt: now,
      updatedAt: now,
    };
    await this.collection.insertOne(doc);
    return toAsset(doc);
  }

  async update(ownerId: string, id: string, patch: UpdateAssetRequest): Promise<Asset | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    const $unset: Record<string, ""> = {};

    if (patch.tierId !== undefined) $set.tierId = patch.tierId;
    if (patch.name !== undefined) $set.name = patch.name;
    if (patch.externalLinks !== undefined) $set.externalLinks = patch.externalLinks;
    if (patch.descriptionMarkdown !== undefined) {
      if (patch.descriptionMarkdown === null) $unset.descriptionMarkdown = "";
      else $set.descriptionMarkdown = patch.descriptionMarkdown;
    }

    const update: Record<string, unknown> = { $set };
    if (Object.keys($unset).length > 0) update.$unset = $unset;

    const doc = await this.collection.findOneAndUpdate({ _id: id, ownerId }, update, {
      returnDocument: "after",
    });
    return doc ? toAsset(doc) : null;
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    const res = await this.collection.deleteOne({ _id: id, ownerId });
    return res.deletedCount > 0;
  }
}
