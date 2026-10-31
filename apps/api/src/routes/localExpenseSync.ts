import { MONTH_REGEX, PutLocalExpenseSyncSchema, moneyToOutput, type LocalExpenseSyncDraft } from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeDraft(draft: LocalExpenseSyncDraft) {
  return {
    id: draft.id,
    ownerId: draft.ownerId,
    month: draft.month,
    categoryEntries: draft.categoryEntries.map((entry) => ({
      categoryId: entry.categoryId,
      amount: moneyToOutput(entry.amount),
    })),
    syncedAt: draft.syncedAt,
  };
}

export async function localExpenseSyncRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.put("/local-expense-sync/:month", async (request, reply) => {
    const { month } = request.params as { month: string };
    if (!MONTH_REGEX.test(month)) {
      return reply.code(400).send({ error: "month must be in YYYY-MM format" });
    }
    const parsed = PutLocalExpenseSyncSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const draft = await app.localExpenseSyncService.sync(request.user.id, month, parsed.data);
    return { draft: serializeDraft(draft) };
  });

  app.get("/local-expense-sync/:month", async (request, reply) => {
    const { month } = request.params as { month: string };
    if (!MONTH_REGEX.test(month)) {
      return reply.code(400).send({ error: "month must be in YYYY-MM format" });
    }
    const draft = await app.localExpenseSyncService.getForMonth(request.user.id, month);
    return { draft: draft ? serializeDraft(draft) : null };
  });
}
