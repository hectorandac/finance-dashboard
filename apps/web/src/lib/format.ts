import type { MoneyAmountDto } from "./types";

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString(undefined, options);
}

export function formatMoney(money: MoneyAmountDto, options?: Intl.NumberFormatOptions): string {
  const formatted = formatNumber(money.amount, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  });
  return `${formatted} ${money.currency}`;
}
