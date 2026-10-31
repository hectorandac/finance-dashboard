import { z } from "zod";

/**
 * Many-to-many: a category can link to several funds at once (e.g. 80% of
 * Transportation to a car fund, the remaining 20% to a general savings
 * fund), and a fund can be fed by several categories — enforced by a unique
 * index on (ownerId, categoryId, fundId) at the repository layer (one row
 * per category→fund pair, not one row per category).
 * `contributionPercent` is the user-tunable ratio applied to that category's
 * share of a month's expenses when computing the fund's cut of that month's
 * savings (see fundAllocationService) — it is NOT itself a percentage of the
 * fund, it's a multiplier on the category's own expense-share. The sum of
 * `contributionPercent` across all of one category's links must never
 * exceed `MAX_TOTAL_CONTRIBUTION_PERCENT` — enforced at the service layer,
 * which has to look at a category's sibling links to check it.
 */
export interface CategoryFundLink {
  id: string;
  ownerId: string;
  categoryId: string;
  fundId: string;
  contributionPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

export const MAX_TOTAL_CONTRIBUTION_PERCENT = 100;

export const CreateCategoryFundLinkSchema = z.object({
  categoryId: z.string().min(1),
  fundId: z.string().min(1),
  contributionPercent: z.number().min(0).max(100),
});
export type CreateCategoryFundLinkRequest = z.infer<typeof CreateCategoryFundLinkSchema>;

export const UpdateCategoryFundLinkSchema = z.object({
  fundId: z.string().min(1).optional(),
  contributionPercent: z.number().min(0).max(100).optional(),
});
export type UpdateCategoryFundLinkRequest = z.infer<typeof UpdateCategoryFundLinkSchema>;
