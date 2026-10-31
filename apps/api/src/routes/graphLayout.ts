import { SaveGraphLayoutSchema } from "@finance/domain";
import type { FastifyInstance } from "fastify";

export async function graphLayoutRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/graph-layout", async (request) => {
    const positions = await app.graphLayoutService.listForOwner(request.user.id);
    return { positions };
  });

  app.put("/graph-layout", async (request, reply) => {
    const parsed = SaveGraphLayoutSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    await app.graphLayoutService.save(request.user.id, parsed.data.positions);
    return { success: true };
  });
}
