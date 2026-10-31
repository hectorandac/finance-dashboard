import { CreateFundSchema, Money, UpdateFundSchema, moneyToOutput, type Fund } from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeFund(fund: Fund) {
  return {
    id: fund.id,
    ownerId: fund.ownerId,
    name: fund.name,
    createdAt: fund.createdAt,
    updatedAt: fund.updatedAt,
  };
}

export async function fundRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/funds", async (request) => {
    const funds = await app.fundService.listForOwner(request.user.id);
    const funded = await Promise.all(
      funds.map(async (fund) => {
        const balances = await app.fundService.getBalance(request.user.id, fund.id);
        return {
          ...serializeFund(fund),
          balances: balances.map((b) => moneyToOutput(Money.fromMinorUnits(b.minorUnits, b.currency))),
        };
      }),
    );
    return { funds: funded };
  });

  app.post("/funds", async (request, reply) => {
    const parsed = CreateFundSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const fund = await app.fundService.create(request.user.id, parsed.data.name);
    return reply.code(201).send({ fund: { ...serializeFund(fund), balances: [] } });
  });

  app.patch("/funds/:id", async (request, reply) => {
    const parsed = UpdateFundSchema.safeParse(request.body);
    if (!parsed.success || !parsed.data.name) {
      return reply.code(400).send({ error: "Invalid request" });
    }
    const { id } = request.params as { id: string };
    const fund = await app.fundService.update(request.user.id, id, parsed.data.name);
    if (!fund) {
      return reply.code(404).send({ error: "Fund not found" });
    }
    return { fund: serializeFund(fund) };
  });

  app.delete("/funds/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.fundService.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Fund not found" });
    }
    return { success: true };
  });

  app.get("/funds/:id/history", async (request) => {
    const { id } = request.params as { id: string };
    const history = await app.fundService.getHistory(request.user.id, id);
    return {
      history: history.map((h) => ({
        month: h.month,
        categoryId: h.categoryId,
        sharePercent: h.sharePercent,
        allocatedAmount: { amount: h.allocatedAmount.toMajorUnits(), currency: h.allocatedAmount.currency },
      })),
    };
  });
}
