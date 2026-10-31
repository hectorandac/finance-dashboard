import { Money } from "./money.js";

export interface RatioWeight<K> {
  key: K;
  weight: number;
}

export interface RatioSplitResult<K> {
  key: K;
  amount: Money;
}

/**
 * Splits `total` across `weights` proportionally, using a largest-remainder
 * algorithm so the outputs always sum EXACTLY back to `total` (no rounding
 * drift lost or gained). This is the one shared percent-splitting primitive
 * in the domain layer — both fund allocation and investment-tier allocation
 * are built on it, rather than each re-deriving their own rounding logic.
 *
 * Weights must be >= 0. An item with weight 0 always receives Money.zero.
 * Throws if `weights` is non-empty but every weight is 0 (nothing to split
 * against) or if any weight is negative.
 */
export function splitByRatio<K>(total: Money, weights: RatioWeight<K>[]): RatioSplitResult<K>[] {
  if (weights.length === 0) {
    return [];
  }

  for (const { weight } of weights) {
    if (weight < 0) {
      throw new Error(`splitByRatio weights must be >= 0, got ${weight}`);
    }
  }

  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  if (totalWeight <= 0) {
    throw new Error("splitByRatio requires at least one positive weight");
  }

  const currency = total.currency;
  const totalMinorUnits = total.minorUnits;

  const shares = weights.map(({ key, weight }) => {
    const exact = (totalMinorUnits * weight) / totalWeight;
    const floor = Math.floor(exact);
    return { key, weight, floor, remainder: exact - floor };
  });

  const allocated = shares.reduce((sum, s) => sum + s.floor, 0);
  let leftover = totalMinorUnits - allocated;

  const byRemainderDesc = [...shares].sort((a, b) => b.remainder - a.remainder);
  const bonusByKey = new Map<K, number>();
  for (const share of byRemainderDesc) {
    if (leftover <= 0) break;
    bonusByKey.set(share.key, 1);
    leftover -= 1;
  }

  return shares.map(({ key, floor }) => ({
    key,
    amount: Money.fromMinorUnits(floor + (bonusByKey.get(key) ?? 0), currency),
  }));
}
