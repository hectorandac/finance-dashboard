import { z } from "zod";

/**
 * Persisted position of one node in the category/fund graph editor.
 * `nodeKey` matches the graph's own node id scheme (`category:<id>` /
 * `fund:<id>`), so the web app can look positions up directly without a
 * separate join table per entity type.
 */
export interface GraphNodePosition {
  nodeKey: string;
  x: number;
  y: number;
}

export const GraphNodePositionSchema = z.object({
  nodeKey: z.string().min(1),
  x: z.number(),
  y: z.number(),
});

export const SaveGraphLayoutSchema = z.object({
  positions: z.array(GraphNodePositionSchema),
});
export type SaveGraphLayoutRequest = z.infer<typeof SaveGraphLayoutSchema>;
