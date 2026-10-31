import { z } from "zod";
import { Money } from "../money/money.js";
import { MoneyAmountSchema } from "../money/moneySchema.js";

/**
 * A disposable mirror of the phone's on-device local expense totals for one
 * not-yet-closed month, pushed up so the web Close-a-month form can offer a
 * one-click "apply" convenience. This is intentionally NOT part of
 * MonthlyClose — it's overwritten wholesale on every sync, carries no
 * immutability/audit guarantees, and is never read by the close computation
 * itself.
 */
export interface LocalExpenseSyncCategoryEntry {
  categoryId: string;
  amount: Money;
}

export interface LocalExpenseSyncDraft {
  id: string;
  ownerId: string;
  month: string;
  categoryEntries: LocalExpenseSyncCategoryEntry[];
  syncedAt: Date;
}

export const PutLocalExpenseSyncSchema = z.object({
  categoryEntries: z
    .array(
      z.object({
        categoryId: z.string().min(1),
        amount: MoneyAmountSchema,
      }),
    )
    .max(200),
});
export type PutLocalExpenseSyncRequest = z.infer<typeof PutLocalExpenseSyncSchema>;
