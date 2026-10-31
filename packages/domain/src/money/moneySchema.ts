import { z } from "zod";
import { isSupportedCurrency } from "./currency.js";
import { Money } from "./money.js";

/**
 * The one shared zod shape for a money-valued request field (major units +
 * currency code, the natural way a human enters an amount). Every endpoint
 * that accepts a monetary amount — category budget targets, monthly-close
 * income/expense/saved figures, fund/investment amounts — reuses this
 * instead of redefining its own amount+currency validation.
 */
export const MoneyAmountSchema = z.object({
  amount: z.number().finite(),
  currency: z.string().refine(isSupportedCurrency, { message: "Unsupported currency" }),
});
export type MoneyAmountInput = z.infer<typeof MoneyAmountSchema>;

export function moneyFromInput(input: MoneyAmountInput): Money {
  return Money.fromMajorUnits(input.amount, input.currency);
}

export function moneyToOutput(money: Money): MoneyAmountInput {
  return { amount: money.toMajorUnits(), currency: money.currency };
}
