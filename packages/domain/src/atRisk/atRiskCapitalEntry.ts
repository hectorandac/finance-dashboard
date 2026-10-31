import { z } from "zod";
import { Money } from "../money/money.js";
import { MoneyAmountSchema } from "../money/moneySchema.js";

/**
 * Illiquid, unpredictable capital — money moved somewhere else (e.g. lent
 * out) that isn't earning a knowable return and isn't guaranteed to come
 * back. Deliberately separate from the investment tiers: there's no
 * benchmark or drift tracking here, just a visible "this money is not
 * available" bucket.
 */
export type AtRiskCapitalStatus = "outstanding" | "returned" | "written-off";

export interface AtRiskCapitalEntry {
  id: string;
  ownerId: string;
  description: string;
  principal: Money;
  dateLent: Date;
  counterparty?: string;
  status: AtRiskCapitalStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StatusSchema = z.enum(["outstanding", "returned", "written-off"]);

export const CreateAtRiskCapitalEntrySchema = z.object({
  description: z.string().trim().min(1).max(200),
  principal: MoneyAmountSchema,
  dateLent: z.string().datetime().or(z.string().date()),
  counterparty: z.string().trim().max(120).optional(),
  notes: z.string().max(2000).optional(),
});
export type CreateAtRiskCapitalEntryRequest = z.infer<typeof CreateAtRiskCapitalEntrySchema>;

export const UpdateAtRiskCapitalEntrySchema = z.object({
  description: z.string().trim().min(1).max(200).optional(),
  status: StatusSchema.optional(),
  counterparty: z.string().trim().max(120).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});
export type UpdateAtRiskCapitalEntryRequest = z.infer<typeof UpdateAtRiskCapitalEntrySchema>;
