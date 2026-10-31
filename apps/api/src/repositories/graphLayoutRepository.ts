import { randomUUID } from "node:crypto";
import type { GraphNodePosition } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface GraphLayoutDocument {
  _id: string;
  ownerId: string;
  nodeKey: string;
  x: number;
  y: number;
  updatedAt: Date;
}

export class GraphLayoutRepository {
  private readonly collection: Collection<GraphLayoutDocument>;

  constructor(db: Db) {
    this.collection = db.collection<GraphLayoutDocument>("graphLayout");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, nodeKey: 1 }, { unique: true });
  }

  async listForOwner(ownerId: string): Promise<GraphNodePosition[]> {
    const docs = await this.collection.find({ ownerId }).toArray();
    return docs.map((doc) => ({ nodeKey: doc.nodeKey, x: doc.x, y: doc.y }));
  }

  async upsertMany(ownerId: string, positions: GraphNodePosition[]): Promise<void> {
    if (positions.length === 0) return;
    const now = new Date();
    await this.collection.bulkWrite(
      positions.map((p) => ({
        updateOne: {
          filter: { ownerId, nodeKey: p.nodeKey },
          update: {
            $set: { x: p.x, y: p.y, updatedAt: now },
            $setOnInsert: { _id: randomUUID(), ownerId, nodeKey: p.nodeKey },
          },
          upsert: true,
        },
      })),
    );
  }
}
