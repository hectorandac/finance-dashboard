import type { FastifyInstance } from "fastify";
import { CategoryNotFoundError } from "../services/budgetInsightService.js";

export async function budgetInsightRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/budget-insights/:categoryId", async (request, reply) => {
    const { categoryId } = request.params as { categoryId: string };
    try {
      const insight = await app.budgetInsightService.getCategoryTrend(request.user.id, categoryId);
      return insight;
    } catch (err) {
      if (err instanceof CategoryNotFoundError) {
        return reply.code(404).send({ error: err.message });
      }
      throw err;
    }
  });
}
