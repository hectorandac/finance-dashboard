import { Money } from "../money/money.js";

/**
 * Rates are relative to `base` (1 unit of base = rates[code] units of code).
 * This is the shape the API's cached FX snapshot and the open.er-api.com
 * response both use.
 */
export interface ExchangeRates {
  base: string;
  rates: Record<string, number>;
}

export class MissingExchangeRateError extends Error {}

/**
 * Pure conversion — the actual HTTP fetch/caching lives in the API layer
 * (ConversionService); this only does the math once rates are known. Never
 * called implicitly: individual entries always display in their native
 * currency, this is only used for aggregate/breakdown views.
 */
export function convertMoney(money: Money, targetCurrency: string, rates: ExchangeRates): Money {
  if (money.currency === targetCurrency) return money;

  const rateFrom = money.currency === rates.base ? 1 : rates.rates[money.currency];
  const rateTo = targetCurrency === rates.base ? 1 : rates.rates[targetCurrency];
  if (rateFrom === undefined) {
    throw new MissingExchangeRateError(`No exchange rate available for ${money.currency}`);
  }
  if (rateTo === undefined) {
    throw new MissingExchangeRateError(`No exchange rate available for ${targetCurrency}`);
  }

  const amountInBase = money.toMajorUnits() / rateFrom;
  const amountInTarget = amountInBase * rateTo;
  return Money.fromMajorUnits(amountInTarget, targetCurrency);
}
