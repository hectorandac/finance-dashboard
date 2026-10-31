import { Money } from "../money/money.js";
import { splitByRatio } from "../money/splitByRatio.js";

export interface CategoryEntryForAllocation {
  categoryId: string;
  amount: Money;
}

export interface CategoryFundLinkForAllocation {
  categoryId: string;
  fundId: string;
  contributionPercent: number;
}

export interface FundAllocationLine {
  fundId: string;
  categoryId: string;
  sharePercent: number;
  allocatedAmount: Money;
}

const UNALLOCATED_KEY = "__unallocated__";

/**
 * Pure allocation math shared by the real monthly-close operation and the
 * preview endpoint, so the two can never disagree: a fund's cut of a
 * month's total savings equals the linked category's share of that month's
 * total expenses, scaled by the link's contributionPercent — an ABSOLUTE
 * fraction of totalSaved, not a ratio relative to other linked categories.
 * Any portion of totalSaved not claimed by a linked category (e.g. a
 * category with no fund, or a contributionPercent below 100) is left as
 * general, un-earmarked savings — it is not forced into any fund. To get
 * splitByRatio's largest-remainder rounding to honor that (it always
 * distributes the *entire* total across whatever weights it's given), a
 * synthetic "unallocated" bucket carries the remaining weight and its
 * result is discarded before returning.
 *
 * Rows are keyed by (fundId, categoryId) — not just fundId — so a fund fed
 * by two categories still sums exactly back to its combined share, and each
 * contributing category stays independently auditable. Conversely, one
 * category can also carry several links to different funds (many-to-many) —
 * each produces its own row, weighted by that link's own contributionPercent
 * (their sum is capped at 100% when links are created/edited, so together
 * they never claim more than the category's own expense share).
 *
 * Categories with no linked fund, or a weight of zero, are simply excluded.
 * Returns [] if there are no linked categories or total expense is zero
 * (nothing to proportion against). A deficit month (totalSaved negative) has
 * no savings to route into funds, so it's treated the same as totalSaved
 * being zero — every linked fund gets a $0 line, never a negative
 * "allocation" clawed back out of it.
 */
export function computeFundAllocations(
  categoryEntries: CategoryEntryForAllocation[],
  categoryFundLinks: CategoryFundLinkForAllocation[],
  totalSaved: Money,
): FundAllocationLine[] {
  if (categoryEntries.length === 0) return [];

  const effectiveSaved = totalSaved.isNegative() ? Money.zero(totalSaved.currency) : totalSaved;

  const totalExpense = categoryEntries.reduce(
    (sum, entry) => sum.add(entry.amount),
    Money.zero(effectiveSaved.currency),
  );
  if (totalExpense.isZero()) return [];

  const linksByCategory = new Map<string, CategoryFundLinkForAllocation[]>();
  for (const link of categoryFundLinks) {
    const existing = linksByCategory.get(link.categoryId);
    if (existing) existing.push(link);
    else linksByCategory.set(link.categoryId, [link]);
  }

  const weighted = categoryEntries
    .flatMap((entry) => {
      const links = linksByCategory.get(entry.categoryId) ?? [];
      const expenseShare = entry.amount.minorUnits / totalExpense.minorUnits;
      return links.map((link) => {
        const weight = expenseShare * (link.contributionPercent / 100);
        return {
          key: `${link.fundId}:${entry.categoryId}`,
          fundId: link.fundId,
          categoryId: entry.categoryId,
          weight,
        };
      });
    })
    .filter((line) => line.weight > 0);

  if (weighted.length === 0) return [];

  const sumWeights = weighted.reduce((sum, w) => sum + w.weight, 0);
  const unallocatedWeight = Math.max(0, 1 - sumWeights);

  const splitInput = weighted.map((w) => ({ key: w.key, weight: w.weight }));
  if (unallocatedWeight > 0) {
    splitInput.push({ key: UNALLOCATED_KEY, weight: unallocatedWeight });
  }

  const split = splitByRatio(effectiveSaved, splitInput);
  const amountByKey = new Map(split.map((s) => [s.key, s.amount]));

  return weighted.map((w) => ({
    fundId: w.fundId,
    categoryId: w.categoryId,
    sharePercent: w.weight * 100,
    allocatedAmount: amountByKey.get(w.key) ?? Money.zero(totalSaved.currency),
  }));
}
