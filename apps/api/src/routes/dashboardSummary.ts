import type { FastifyInstance } from "fastify";

export async function dashboardSummaryRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/dashboard/summary", async (request) => {
    const query = request.query as { currency?: string };
    const referenceCurrency = query.currency ?? "USD";
    return app.dashboardSummaryService.getSummary(request.user.id, referenceCurrency);
  });
}
