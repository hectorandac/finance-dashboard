import {
  CreateAssetSchema,
  CreatePerformanceEntrySchema,
  UpdateAssetSchema,
  type Asset,
  type PerformanceEntry,
} from "@finance/domain";
import type { FastifyInstance } from "fastify";
import { InvestmentValidationError } from "../services/assetService.js";

function serializeAsset(asset: Asset) {
  return {
    id: asset.id,
    ownerId: asset.ownerId,
    tierId: asset.tierId,
    name: asset.name,
    descriptionMarkdown: asset.descriptionMarkdown ?? null,
    externalLinks: asset.externalLinks,
    createdAt: asset.createdAt,
    updatedAt: asset.updatedAt,
  };
}

function serializePerformanceEntry(entry: PerformanceEntry) {
  return {
    id: entry.id,
    assetId: entry.assetId,
    month: entry.month,
    performancePercent: entry.performancePercent,
    note: entry.note ?? null,
    createdAt: entry.createdAt,
  };
}

export async function assetRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/assets", async (request) => {
    const assets = await app.assetService.listForOwner(request.user.id);
    return { assets: assets.map(serializeAsset) };
  });

  app.post("/assets", async (request, reply) => {
    const parsed = CreateAssetSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    try {
      const asset = await app.assetService.create(request.user.id, parsed.data);
      return reply.code(201).send({ asset: serializeAsset(asset) });
    } catch (err) {
      if (err instanceof InvestmentValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/assets/:id", async (request, reply) => {
    const parsed = UpdateAssetSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    try {
      const asset = await app.assetService.update(request.user.id, id, parsed.data);
      if (!asset) {
        return reply.code(404).send({ error: "Asset not found" });
      }
      return { asset: serializeAsset(asset) };
    } catch (err) {
      if (err instanceof InvestmentValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.delete("/assets/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.assetService.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Asset not found" });
    }
    return { success: true };
  });

  app.get("/assets/:id/performance-entries", async (request) => {
    const { id } = request.params as { id: string };
    const entries = await app.assetService.getPerformanceHistory(request.user.id, id);
    return { performanceEntries: entries.map(serializePerformanceEntry) };
  });

  app.post("/assets/:id/performance-entries", async (request, reply) => {
    const parsed = CreatePerformanceEntrySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    try {
      const entry = await app.assetService.recordPerformance(request.user.id, id, parsed.data);
      return reply.code(201).send({ performanceEntry: serializePerformanceEntry(entry) });
    } catch (err) {
      if (err instanceof InvestmentValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });
}
