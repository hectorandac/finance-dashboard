import { z } from "zod";
import { MONTH_REGEX } from "../monthlyClose/monthlyClose.js";

export interface PerformanceEntry {
  id: string;
  ownerId: string;
  assetId: string;
  month: string;
  performancePercent: number;
  note?: string;
  createdAt: Date;
}

export const CreatePerformanceEntrySchema = z.object({
  month: z.string().regex(MONTH_REGEX, "month must be in YYYY-MM format"),
  performancePercent: z.number(),
  note: z.string().max(500).optional(),
});
export type CreatePerformanceEntryRequest = z.infer<typeof CreatePerformanceEntrySchema>;
