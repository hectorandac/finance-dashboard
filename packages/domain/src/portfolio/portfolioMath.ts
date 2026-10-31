import { isSupportedCurrency } from "../money/currency.js";
import { Money } from "../money/money.js";
import type { Holding } from "./holding.js";
import type { Quote } from "./quote.js";

export interface HoldingValue {
  costBasis: Money;
  /** null when no quote is cached yet, or the quote's currency isn't in the app's registry. */
  marketValue: Money | null;
  /** null whenever marketValue is null, or the quote's currency differs from costBasis's (can't diff across currencies without an explicit conversion). */
  unrealizedGain: Money | null;
  unrealizedGainPercent: number | null;
}

export function averageCostPerShare(holding: Holding): number {
  return holding.costBasis.toMajorUnits() / holding.quantity;
}

/**
 * Pure valuation math — no fetching, no caching, just "given this position
 * and this quote, what's it worth." Degrades gracefully rather than
 * throwing: a missing quote, an unregistered currency, or a currency
 * mismatch between the quote and the recorded cost basis all fall back to
 * "market value unknown" instead of blowing up the whole portfolio summary
 * over one bad row.
 */
export function holdingValue(holding: Holding, quote: Quote | null): HoldingValue {
  const costBasis = holding.costBasis;

  if (!quote || !isSupportedCurrency(quote.currency)) {
    return { costBasis, marketValue: null, unrealizedGain: null, unrealizedGainPercent: null };
  }

  const marketValue = Money.fromMajorUnits(quote.price * holding.quantity, quote.currency);

  if (quote.currency !== costBasis.currency) {
    return { costBasis, marketValue, unrealizedGain: null, unrealizedGainPercent: null };
  }

  const unrealizedGain = marketValue.subtract(costBasis);
  const unrealizedGainPercent = costBasis.isZero()
    ? 0
    : (unrealizedGain.toMajorUnits() / costBasis.toMajorUnits()) * 100;

  return { costBasis, marketValue, unrealizedGain, unrealizedGainPercent };
}
