import { moneyToOutput } from "@finance/domain";
import type { FastifyInstance } from "fastify";
import { OllamaExtractionError } from "../services/ollamaService.js";
import type { ExtractedExpense } from "../services/expenseExtractionService.js";

function serializeCategory(category: NonNullable<ExtractedExpense["category"]>) {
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

function serializeExtractedExpense(expense: ExtractedExpense) {
  return {
    category: expense.category ? serializeCategory(expense.category) : null,
    suggestedCategoryName: expense.suggestedCategoryName,
    amount: expense.amount,
    currency: expense.currency,
    description: expense.description,
  };
}

export async function expenseExtractionRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.post("/expenses/extract", async (request, reply) => {
    const file = await request.file();
    if (!file) {
      return reply.code(400).send({ error: "Image file required" });
    }
    if (!file.mimetype.startsWith("image/")) {
      return reply.code(415).send({ error: "File must be an image" });
    }

    const buffer = await file.toBuffer();

    try {
      const transactions = await app.expenseExtractionService.extract(request.user.id, buffer);
      return { transactions: transactions.map(serializeExtractedExpense) };
    } catch (err) {
      if (err instanceof OllamaExtractionError) {
        return reply.code(502).send({ error: "Extraction failed" });
      }
      throw err;
    }
  });
}
