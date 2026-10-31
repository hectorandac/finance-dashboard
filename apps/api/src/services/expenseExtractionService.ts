import { isSupportedCurrency, listCurrencies, matchCategoryByName, type Category } from "@finance/domain";
import type { CategoryRepository } from "../repositories/categoryRepository.js";
import type { OllamaService } from "./ollamaService.js";

export interface ExtractedExpense {
  category: Category | null;
  suggestedCategoryName: string;
  amount: number;
  currency: string;
  description: string;
}

export class ExpenseExtractionService {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly ollama: OllamaService,
  ) {}

  async extract(ownerId: string, imageBuffer: Buffer): Promise<ExtractedExpense[]> {
    const categories = await this.categories.listForOwner(ownerId);
    const supportedCurrencies = listCurrencies().map((c) => c.code);
    const raw = await this.ollama.extractTransactions(
      imageBuffer.toString("base64"),
      categories.map((c) => c.name),
      supportedCurrencies,
    );

    return raw.map((t) => ({
      category: matchCategoryByName(categories, t.category) ?? null,
      suggestedCategoryName: t.category,
      amount: t.amount,
      currency: isSupportedCurrency(t.currency) ? t.currency : supportedCurrencies[0]!,
      description: t.description,
    }));
  }
}
