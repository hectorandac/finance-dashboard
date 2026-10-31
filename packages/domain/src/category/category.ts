import { z } from "zod";
import { Money } from "../money/money.js";
import { MoneyAmountSchema } from "../money/moneySchema.js";

export interface Category {
  id: string;
  ownerId: string;
  name: string;
  color?: string;
  monthlyBudgetTarget?: Money;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Seeded on first use for a new owner — freely editable/removable afterward. */
export const DEFAULT_CATEGORY_NAMES: readonly string[] = [
  "Housing",
  "Groceries",
  "Transportation",
  "Utilities",
  "Dining Out",
  "Entertainment",
  "Health",
  "Other",
];

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const CreateCategorySchema = z.object({
  name: z.string().trim().min(1).max(60),
  color: z.string().regex(HEX_COLOR).optional(),
  monthlyBudgetTarget: MoneyAmountSchema.optional(),
});
export type CreateCategoryRequest = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  color: z.string().regex(HEX_COLOR).nullable().optional(),
  monthlyBudgetTarget: MoneyAmountSchema.nullable().optional(),
  active: z.boolean().optional(),
});
export type UpdateCategoryRequest = z.infer<typeof UpdateCategorySchema>;
