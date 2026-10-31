import type { CategoryRepository } from "../repositories/categoryRepository.js";
import type { MonthlyCloseRepository } from "../repositories/monthlyCloseRepository.js";

export class CategoryNotFoundError extends Error {}

export interface BudgetInsightMonth {
  month: string;
  amount: number;
  currency: string;
  overBudget: boolean;
}

export interface BudgetInsight {
  categoryId: string;
  categoryName: string;
  monthlyBudgetTarget: { amount: number; currency: string } | null;
  history: BudgetInsightMonth[];
}

/**
 * Purely informational — reads actual spend history against the category's
 * CURRENT budget target. Never writes anything, never touches a recorded
 * MonthlyClose figure; changing the target only moves the reference line
 * for future views.
 */
export class BudgetInsightService {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly monthlyCloses: MonthlyCloseRepository,
  ) {}

  async getCategoryTrend(ownerId: string, categoryId: string): Promise<BudgetInsight> {
    const category = await this.categories.findById(ownerId, categoryId);
    if (!category) {
      throw new CategoryNotFoundError("Category not found for this owner");
    }

    const history = await this.monthlyCloses.listCategoryHistory(ownerId, categoryId);
    const targetMajorUnits = category.monthlyBudgetTarget?.toMajorUnits();

    return {
      categoryId: category.id,
      categoryName: category.name,
      monthlyBudgetTarget: category.monthlyBudgetTarget
        ? { amount: category.monthlyBudgetTarget.toMajorUnits(), currency: category.monthlyBudgetTarget.currency }
        : null,
      history: history.map((h) => ({
        month: h.month,
        amount: h.amount.toMajorUnits(),
        currency: h.amount.currency,
        overBudget: targetMajorUnits !== undefined && h.amount.toMajorUnits() > targetMajorUnits,
      })),
    };
  }
}
