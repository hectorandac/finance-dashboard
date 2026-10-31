import {
  CreateInvestmentTierSchema,
  Money,
  UpdateInvestmentTierSchema,
  moneyToOutput,
  type InvestmentTier,
} from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeTier(tier: InvestmentTier) {
  return {
    id: tier.id,
    ownerId: tier.ownerId,
    name: tier.name,
    targetAllocationPercent: tier.targetAllocationPercent,
    benchmarkPercent: tier.benchmarkPercent,
    createdAt: tier.createdAt,
    updatedAt: tier.updatedAt,
  };
}

export async function investmentTierRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/investment-tiers", async (request) => {
    const tiers = await app.investmentTierService.listForOwner(request.user.id);
    return { tiers: tiers.map(serializeTier) };
  });

  app.post("/investment-tiers", async (request, reply) => {
    const parsed = CreateInvestmentTierSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const tier = await app.investmentTierService.create(request.user.id, parsed.data);
    return reply.code(201).send({ tier: serializeTier(tier) });
  });

  app.patch("/investment-tiers/:id", async (request, reply) => {
    const parsed = UpdateInvestmentTierSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    const tier = await app.investmentTierService.update(request.user.id, id, parsed.data);
    if (!tier) {
      return reply.code(404).send({ error: "Investment tier not found" });
    }
    return { tier: serializeTier(tier) };
  });

  app.delete("/investment-tiers/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.investmentTierService.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Investment tier not found" });
    }
    return { success: true };
  });

  app.get("/investment-tiers/:id/balance", async (request) => {
    const { id } = request.params as { id: string };
    const balances = await app.monthlyCloseRepository.sumInvestmentAllocations(request.user.id, id);
    return { balances: balances.map((b) => moneyToOutput(Money.fromMinorUnits(b.minorUnits, b.currency))) };
  });
}
