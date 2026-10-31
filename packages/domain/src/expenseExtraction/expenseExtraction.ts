import { z } from "zod";
import { Category } from "../category/category.js";

/**
 * The shape a multimodal LLM (Ollama running gemma4:e2b) is asked to return
 * when reading a bank-notification screenshot. Untrusted model output — always
 * zod-parsed before use, never trusted as-is.
 */
export const ExtractedTransactionSchema = z.object({
  category: z.string().min(1).max(60),
  amount: z.number().finite(),
  currency: z.string().min(1),
  description: z.string().max(200),
});
export type ExtractedTransaction = z.infer<typeof ExtractedTransactionSchema>;

/** A screenshot may show one notification or a whole transaction list. */
export const ExpenseExtractionResponseSchema = z.object({
  transactions: z.array(ExtractedTransactionSchema).max(30),
});
export type ExpenseExtractionResponse = z.infer<typeof ExpenseExtractionResponseSchema>;

/**
 * Case-insensitive, trimmed exact match against the owner's real categories.
 * Returns undefined (never a guessed substitute) when the model's string
 * doesn't match anything real — callers must surface this as "pick a
 * category" rather than silently reassigning to something else.
 */
export function matchCategoryByName(categories: Category[], name: string): Category | undefined {
  const needle = name.trim().toLowerCase();
  return categories.find((category) => category.name.trim().toLowerCase() === needle);
}
