import type { FastifyInstance } from "fastify";

export async function investmentDashboardRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/investments/dashboard", async (request) => {
    const entries = await app.investmentDashboardService.getDashboard(request.user.id);
    return { assets: entries };
  });
}
