import { CreateHoldingSchema, UpdateHoldingSchema, moneyFromInput, moneyToOutput, type Holding } from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeHolding(holding: Holding) {
  return {
    id: holding.id,
    ownerId: holding.ownerId,
    symbol: holding.symbol,
    market: holding.market,
    assetType: holding.assetType,
    name: holding.name ?? null,
    quantity: holding.quantity,
    costBasis: moneyToOutput(holding.costBasis),
    createdAt: holding.createdAt,
    updatedAt: holding.updatedAt,
  };
}

export async function holdingRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/holdings", async (request) => {
    const holdings = await app.holdingRepository.listForOwner(request.user.id);
    return { holdings: holdings.map(serializeHolding) };
  });

  app.post("/holdings", async (request, reply) => {
    const parsed = CreateHoldingSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const holding = await app.holdingRepository.create({
      ownerId: request.user.id,
      symbol: parsed.data.symbol,
      market: parsed.data.market,
      assetType: parsed.data.assetType,
      ...(parsed.data.name !== undefined && { name: parsed.data.name }),
      quantity: parsed.data.quantity,
      costBasis: moneyFromInput(parsed.data.costBasis),
    });
    return reply.code(201).send({ holding: serializeHolding(holding) });
  });

  app.patch("/holdings/:id", async (request, reply) => {
    const parsed = UpdateHoldingSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    const holding = await app.holdingRepository.update(request.user.id, id, {
      ...(parsed.data.symbol !== undefined && { symbol: parsed.data.symbol }),
      ...(parsed.data.market !== undefined && { market: parsed.data.market }),
      ...(parsed.data.assetType !== undefined && { assetType: parsed.data.assetType }),
      ...(parsed.data.name !== undefined && { name: parsed.data.name }),
      ...(parsed.data.quantity !== undefined && { quantity: parsed.data.quantity }),
      ...(parsed.data.costBasis !== undefined && { costBasis: moneyFromInput(parsed.data.costBasis) }),
    });
    if (!holding) {
      return reply.code(404).send({ error: "Holding not found" });
    }
    return { holding: serializeHolding(holding) };
  });

  app.delete("/holdings/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.holdingRepository.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Holding not found" });
    }
    return { success: true };
  });
}
