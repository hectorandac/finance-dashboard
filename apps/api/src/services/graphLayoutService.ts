import type { GraphNodePosition } from "@finance/domain";
import type { GraphLayoutRepository } from "../repositories/graphLayoutRepository.js";

export class GraphLayoutService {
  constructor(private readonly layout: GraphLayoutRepository) {}

  listForOwner(ownerId: string): Promise<GraphNodePosition[]> {
    return this.layout.listForOwner(ownerId);
  }

  save(ownerId: string, positions: GraphNodePosition[]): Promise<void> {
    return this.layout.upsertMany(ownerId, positions);
  }
}
