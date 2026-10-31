import { CreateCategorySchema, UpdateCategorySchema, moneyToOutput, type Category } from "@finance/domain";
import type { FastifyInstance } from "fastify";

function serializeCategory(category: Category) {
  return {
    id: category.id,
    ownerId: category.ownerId,
    name: category.name,
    color: category.color ?? null,
    monthlyBudgetTarget: category.monthlyBudgetTarget ? moneyToOutput(category.monthlyBudgetTarget) : null,
    active: category.active,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export async function categoryRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/categories", async (request) => {
    const includeInactive = (request.query as { includeInactive?: string }).includeInactive === "true";
    const categories = await app.categoryService.listForOwner(request.user.id, includeInactive);
    return { categories: categories.map(serializeCategory) };
  });

  app.post("/categories", async (request, reply) => {
    const parsed = CreateCategorySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const category = await app.categoryService.create(request.user.id, parsed.data);
    return reply.code(201).send({ category: serializeCategory(category) });
  });

  app.patch("/categories/:id", async (request, reply) => {
    const parsed = UpdateCategorySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { id } = request.params as { id: string };
    const category = await app.categoryService.update(request.user.id, id, parsed.data);
    if (!category) {
      return reply.code(404).send({ error: "Category not found" });
    }
    return { category: serializeCategory(category) };
  });

  app.delete("/categories/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const category = await app.categoryService.deactivate(request.user.id, id);
    if (!category) {
      return reply.code(404).send({ error: "Category not found" });
    }
    return { category: serializeCategory(category) };
  });
}
