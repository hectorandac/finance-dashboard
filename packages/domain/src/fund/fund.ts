import { z } from "zod";

export interface Fund {
  id: string;
  ownerId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateFundSchema = z.object({
  name: z.string().trim().min(1).max(60),
});
export type CreateFundRequest = z.infer<typeof CreateFundSchema>;

export const UpdateFundSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
});
export type UpdateFundRequest = z.infer<typeof UpdateFundSchema>;
