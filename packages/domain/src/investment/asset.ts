import { z } from "zod";

export interface Asset {
  id: string;
  ownerId: string;
  tierId: string;
  name: string;
  descriptionMarkdown?: string;
  externalLinks: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const CreateAssetSchema = z.object({
  tierId: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  descriptionMarkdown: z.string().max(5000).optional(),
  externalLinks: z.array(z.string().url()).max(20).default([]),
});
export type CreateAssetRequest = z.infer<typeof CreateAssetSchema>;

export const UpdateAssetSchema = z.object({
  tierId: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(80).optional(),
  descriptionMarkdown: z.string().max(5000).nullable().optional(),
  externalLinks: z.array(z.string().url()).max(20).optional(),
});
export type UpdateAssetRequest = z.infer<typeof UpdateAssetSchema>;
