import {
  CreateAtRiskCapitalEntrySchema,
  UpdateAtRiskCapitalEntrySchema,
  moneyToOutput,
  type AtRiskCapitalEntry,
} from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeEntry(entry: AtRiskCapitalEntry) {
  return {
    id: entry.id,
    ownerId: entry.ownerId,
    description: entry.description,
    principal: moneyToOutput(entry.principal),
    dateLent: entry.dateLent,
    counterparty: entry.counterparty ?? null,
    status: entry.status,
    notes: entry.notes ?? null,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

export async function atRiskCapitalRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/at-risk-capital", async (request) => {
    const entries = await app.atRiskCapitalService.listForOwner(request.user.id);
    return { entries: entries.map(serializeEntry) };
  });

  app.post("/at-risk-capital", async (request, reply) => {
    const parsed = CreateAtRiskCapitalEntrySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const entry = await app.atRiskCapitalService.create(request.user.id, parsed.data);
    return reply.code(201).send({ entry: serializeEntry(entry) });
  });

  app.patch("/at-risk-capital/:id", async (request, reply) => {
    const parsed = UpdateAtRiskCapitalEntrySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    const entry = await app.atRiskCapitalService.update(request.user.id, id, parsed.data);
    if (!entry) {
      return reply.code(404).send({ error: "Entry not found" });
    }
    return { entry: serializeEntry(entry) };
  });

  app.delete("/at-risk-capital/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.atRiskCapitalService.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Entry not found" });
    }
    return { success: true };
  });
}
