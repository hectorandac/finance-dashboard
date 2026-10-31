import { Money } from "../money/money.js";
import { splitByRatio } from "../money/splitByRatio.js";

export interface TierForAllocation {
  tierId: string;
  targetAllocationPercent: number;
}

export interface InvestmentAllocationLine {
  tierId: string;
  allocatedAmount: Money;
}

/**
 * Splits a fixed monthly investment contribution across tiers by their
 * target allocation percentages. Unlike fundAllocationService, this
 * distributes the ENTIRE contribution (weights are relative to each other,
 * not absolute fractions of some larger pool) — the investment contribution
 * is already the carved-out slice, so all of it lands in a tier.
 */
export function computeInvestmentAllocations(
  tiers: TierForAllocation[],
  contribution: Money,
): InvestmentAllocationLine[] {
  const positiveTiers = tiers.filter((t) => t.targetAllocationPercent > 0);
  if (positiveTiers.length === 0) return [];

  const split = splitByRatio(
    contribution,
    positiveTiers.map((t) => ({ key: t.tierId, weight: t.targetAllocationPercent })),
  );

  return split.map((s) => ({ tierId: s.key, allocatedAmount: s.amount }));
}
