import { z } from "zod";

/**
 * Risky/Mid-risk/No-risk are seeded rows, not a hardcoded enum, so the user
 * can rename or add tiers freely.
 */
export interface InvestmentTier {
  id: string;
  ownerId: string;
  name: string;
  targetAllocationPercent: number;
  benchmarkPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_INVESTMENT_TIERS: readonly { name: string; targetAllocationPercent: number; benchmarkPercent: number }[] = [
  { name: "No-Risk", targetAllocationPercent: 30, benchmarkPercent: 4 },
  { name: "Mid-Risk", targetAllocationPercent: 40, benchmarkPercent: 7 },
  { name: "Risky", targetAllocationPercent: 30, benchmarkPercent: 12 },
];

export const CreateInvestmentTierSchema = z.object({
  name: z.string().trim().min(1).max(60),
  targetAllocationPercent: z.number().min(0).max(100),
  benchmarkPercent: z.number(),
});
export type CreateInvestmentTierRequest = z.infer<typeof CreateInvestmentTierSchema>;

export const UpdateInvestmentTierSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  targetAllocationPercent: z.number().min(0).max(100).optional(),
  benchmarkPercent: z.number().optional(),
});
export type UpdateInvestmentTierRequest = z.infer<typeof UpdateInvestmentTierSchema>;
