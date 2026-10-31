import {
  CreateCategoryFundLinkSchema,
  UpdateCategoryFundLinkSchema,
  type CategoryFundLink,
} from "@finance/domain";
import type { FastifyInstance } from "fastify";
import {
  ContributionPercentExceededError,
  LinkTargetNotFoundError,
} from "../services/categoryFundLinkService.js";

function serializeLink(link: CategoryFundLink) {
  return {
    id: link.id,
    ownerId: link.ownerId,
    categoryId: link.categoryId,
    fundId: link.fundId,
    contributionPercent: link.contributionPercent,
    createdAt: link.createdAt,
    updatedAt: link.updatedAt,
  };
}

export async function categoryFundLinkRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/category-fund-links", async (request) => {
    const links = await app.categoryFundLinkService.listForOwner(request.user.id);
    return { links: links.map(serializeLink) };
  });

  app.post("/category-fund-links", async (request, reply) => {
    const parsed = CreateCategoryFundLinkSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    try {
      const link = await app.categoryFundLinkService.setLink(request.user.id, parsed.data);
      return reply.code(201).send({ link: serializeLink(link) });
    } catch (err) {
      if (err instanceof LinkTargetNotFoundError || err instanceof ContributionPercentExceededError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/category-fund-links/:id", async (request, reply) => {
    const parsed = UpdateCategoryFundLinkSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    try {
      const link = await app.categoryFundLinkService.update(request.user.id, id, parsed.data);
      if (!link) {
        return reply.code(404).send({ error: "Link not found" });
      }
      return { link: serializeLink(link) };
    } catch (err) {
      if (err instanceof LinkTargetNotFoundError || err instanceof ContributionPercentExceededError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.delete("/category-fund-links/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await app.categoryFundLinkService.delete(request.user.id, id);
    if (!deleted) {
      return reply.code(404).send({ error: "Link not found" });
    }
    return { success: true };
  });
}
