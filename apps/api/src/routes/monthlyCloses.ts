import {
  CreateMonthlyCloseSchema,
  QuickAddExpenseSchema,
  UpdateMonthlyCloseSchema,
  moneyToOutput,
  type CategoryEntrySnapshot,
  type FundAllocationSnapshot,
  type InvestmentAllocationSnapshot,
  type MonthlyClose,
} from "@finance/domain";
import type { FastifyInstance } from "fastify";
import { DuplicateMonthError, MonthlyCloseValidationError } from "../services/monthlyCloseService.js";

function serializeCategoryEntry(entry: CategoryEntrySnapshot) {
  return {
    categoryId: entry.categoryId,
    categoryNameAtClose: entry.categoryNameAtClose,
    categoryColorAtClose: entry.categoryColorAtClose ?? null,
    amount: moneyToOutput(entry.amount),
  };
}

function serializeFundAllocation(line: FundAllocationSnapshot) {
  return {
    fundId: line.fundId,
    fundNameAtClose: line.fundNameAtClose,
    categoryId: line.categoryId,
    sharePercent: line.sharePercent,
    allocatedAmount: moneyToOutput(line.allocatedAmount),
  };
}

function serializeInvestmentAllocation(line: InvestmentAllocationSnapshot) {
  return {
    tierId: line.tierId,
    tierNameAtClose: line.tierNameAtClose,
    targetAllocationPercentAtClose: line.targetAllocationPercentAtClose,
    allocatedAmount: moneyToOutput(line.allocatedAmount),
  };
}

function serializeMonthlyClose(close: MonthlyClose) {
  return {
    id: close.id,
    ownerId: close.ownerId,
    month: close.month,
    totalIncome: moneyToOutput(close.totalIncome),
    totalExpense: moneyToOutput(close.totalExpense),
    totalSaved: moneyToOutput(close.totalSaved),
    investmentContribution: close.investmentContribution ? moneyToOutput(close.investmentContribution) : null,
    categoryEntries: close.categoryEntries.map(serializeCategoryEntry),
    categoryFundLinksAtClose: close.categoryFundLinksAtClose,
    fundAllocations: close.fundAllocations.map(serializeFundAllocation),
    investmentAllocations: close.investmentAllocations.map(serializeInvestmentAllocation),
    createdAt: close.createdAt,
    updatedAt: close.updatedAt,
    editHistory: close.editHistory,
  };
}

export async function monthlyCloseRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/monthly-closes", async (request) => {
    const closes = await app.monthlyCloseService.listForOwner(request.user.id);
    return { monthlyCloses: closes.map(serializeMonthlyClose) };
  });

  app.get("/monthly-closes/:month", async (request, reply) => {
    const { month } = request.params as { month: string };
    const close = await app.monthlyCloseService.getByMonth(request.user.id, month);
    if (!close) {
      return reply.code(404).send({ error: "No closed month found" });
    }
    return { monthlyClose: serializeMonthlyClose(close) };
  });

  app.post("/monthly-closes/preview-allocation", async (request, reply) => {
    const parsed = CreateMonthlyCloseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    try {
      const snapshot = await app.monthlyCloseService.preview(request.user.id, parsed.data);
      return {
        totalExpense: moneyToOutput(snapshot.totalExpense),
        categoryEntries: snapshot.categoryEntries.map(serializeCategoryEntry),
        categoryFundLinksAtClose: snapshot.categoryFundLinksAtClose,
        fundAllocations: snapshot.fundAllocations.map(serializeFundAllocation),
        investmentAllocations: snapshot.investmentAllocations.map(serializeInvestmentAllocation),
      };
    } catch (err) {
      if (err instanceof MonthlyCloseValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.post("/monthly-closes", async (request, reply) => {
    const parsed = CreateMonthlyCloseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    try {
      const close = await app.monthlyCloseService.create(request.user.id, parsed.data);
      return reply.code(201).send({ monthlyClose: serializeMonthlyClose(close) });
    } catch (err) {
      if (err instanceof DuplicateMonthError) {
        return reply.code(409).send({ error: err.message });
      }
      if (err instanceof MonthlyCloseValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.post("/monthly-closes/:month/quick-add", async (request, reply) => {
    const parsed = QuickAddExpenseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { month } = request.params as { month: string };
    try {
      const close = await app.monthlyCloseService.quickAddExpense(request.user.id, month, parsed.data);
      return { monthlyClose: serializeMonthlyClose(close) };
    } catch (err) {
      if (err instanceof MonthlyCloseValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });

  app.post("/monthly-closes/:month/recompute-allocation", async (request, reply) => {
    const { month } = request.params as { month: string };
    const close = await app.monthlyCloseService.recomputeAllocation(request.user.id, month);
    if (!close) {
      return reply.code(404).send({ error: "No closed month found" });
    }
    return { monthlyClose: serializeMonthlyClose(close) };
  });

  app.patch("/monthly-closes/:month", async (request, reply) => {
    const parsed = UpdateMonthlyCloseSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }
    const { month } = request.params as { month: string };
    try {
      const close = await app.monthlyCloseService.edit(request.user.id, month, parsed.data);
      if (!close) {
        return reply.code(404).send({ error: "No closed month found" });
      }
      return { monthlyClose: serializeMonthlyClose(close) };
    } catch (err) {
      if (err instanceof MonthlyCloseValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      throw err;
    }
  });
}
