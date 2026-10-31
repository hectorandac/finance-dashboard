import { z } from "zod";
import { Money } from "../money/money.js";
import { MoneyAmountSchema } from "../money/moneySchema.js";

export type AssetType = "stock" | "etf";

/**
 * A real brokerage position — objective, ticker-driven, priced by the
 * market (via MarketDataService server-side). Deliberately separate from
 * the existing investment/Asset entity, which is a manual, subjective,
 * free-text log with no ticker or live price anywhere in it.
 */
export interface Holding {
  id: string;
  ownerId: string;
  symbol: string;
  /** Exchange/region code the symbol trades on, e.g. "US", "KR", "JP" — drives which market-data provider is queried. */
  market: string;
  assetType: AssetType;
  /** Optional display label (e.g. "Samsung Electronics") — cosmetic only, never used to resolve the symbol. */
  name?: string;
  /** Fractional shares allowed. */
  quantity: number;
  /** Total cost paid, not per-share — average cost derives via quantity. */
  costBasis: Money;
  createdAt: Date;
  updatedAt: Date;
}

const SYMBOL = z
  .string()
  .trim()
  .min(1)
  .max(20)
  .transform((s) => s.toUpperCase());
const MARKET = z
  .string()
  .trim()
  .min(1)
  .max(10)
  .transform((s) => s.toUpperCase());

export const CreateHoldingSchema = z.object({
  symbol: SYMBOL,
  market: MARKET,
  assetType: z.enum(["stock", "etf"]),
  name: z.string().trim().min(1).max(120).optional(),
  quantity: z.number().positive(),
  costBasis: MoneyAmountSchema,
});
export type CreateHoldingRequest = z.infer<typeof CreateHoldingSchema>;

export const UpdateHoldingSchema = z.object({
  symbol: SYMBOL.optional(),
  market: MARKET.optional(),
  assetType: z.enum(["stock", "etf"]).optional(),
  name: z.string().trim().min(1).max(120).nullable().optional(),
  quantity: z.number().positive().optional(),
  costBasis: MoneyAmountSchema.optional(),
});
export type UpdateHoldingRequest = z.infer<typeof UpdateHoldingSchema>;
