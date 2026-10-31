import { z } from "zod";
import { Money } from "../money/money.js";
import { MoneyAmountSchema } from "../money/moneySchema.js";

/** "YYYY-MM" */
export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export interface CategoryEntrySnapshot {
  categoryId: string;
  categoryNameAtClose: string;
  categoryColorAtClose?: string;
  amount: Money;
}

export interface CategoryFundLinkSnapshot {
  categoryId: string;
  fundId: string;
  fundNameAtClose: string;
  contributionPercentAtClose: number;
}

export interface FundAllocationSnapshot {
  fundId: string;
  fundNameAtClose: string;
  categoryId: string;
  sharePercent: number;
  allocatedAmount: Money;
}

/** A fixed slice of savings the user routes to investing, independent of any category. */
export interface InvestmentAllocationSnapshot {
  tierId: string;
  tierNameAtClose: string;
  targetAllocationPercentAtClose: number;
  allocatedAmount: Money;
}

export interface MonthlyCloseEdit {
  editedAt: Date;
  changedFields: string[];
}

/**
 * The aggregate that enforces immutability of category/fund/tier
 * *definitions*: everything rendered for a closed month comes from these
 * embedded snapshots, never a live re-fetch of Category/Fund/
 * CategoryFundLink/InvestmentTier by id. The month's own figures
 * (income/expenses/saved) remain directly editable for reconciliation —
 * see MonthlyCloseService.edit — which is a different concern from the
 * definitions-immutability guarantee.
 */
export interface MonthlyClose {
  id: string;
  ownerId: string;
  month: string;
  totalIncome: Money;
  totalExpense: Money;
  totalSaved: Money;
  investmentContribution?: Money;
  categoryEntries: CategoryEntrySnapshot[];
  categoryFundLinksAtClose: CategoryFundLinkSnapshot[];
  fundAllocations: FundAllocationSnapshot[];
  investmentAllocations: InvestmentAllocationSnapshot[];
  createdAt: Date;
  updatedAt: Date;
  editHistory: MonthlyCloseEdit[];
}

const CategoryEntryInputSchema = z.object({
  categoryId: z.string().min(1),
  amount: MoneyAmountSchema,
});

export const CreateMonthlyCloseSchema = z.object({
  month: z.string().regex(MONTH_REGEX, "month must be in YYYY-MM format"),
  totalIncome: MoneyAmountSchema,
  totalSaved: MoneyAmountSchema,
  investmentContribution: MoneyAmountSchema.optional(),
  categoryEntries: z.array(CategoryEntryInputSchema).min(1),
});
export type CreateMonthlyCloseRequest = z.infer<typeof CreateMonthlyCloseSchema>;

export const UpdateMonthlyCloseSchema = z.object({
  totalIncome: MoneyAmountSchema.optional(),
  totalSaved: MoneyAmountSchema.optional(),
  investmentContribution: MoneyAmountSchema.optional(),
  categoryEntries: z.array(CategoryEntryInputSchema).min(1).optional(),
});
export type UpdateMonthlyCloseRequest = z.infer<typeof UpdateMonthlyCloseSchema>;

/**
 * The mobile "quick add" input: a single category amount, added to whatever
 * that category already has recorded for the month (creating the month with
 * placeholder zero income/saved if it doesn't exist yet — those get filled
 * in at the real month-end close). This is the one place the "log one
 * expense as it happens" mobile UX meets the "close a whole month at once"
 * aggregate — it's additive sugar over create/edit, not a new source of truth.
 */
export const QuickAddExpenseSchema = z.object({
  categoryId: z.string().min(1),
  amount: MoneyAmountSchema,
});
export type QuickAddExpenseRequest = z.infer<typeof QuickAddExpenseSchema>;
