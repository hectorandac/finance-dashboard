import { ExpenseExtractionResponseSchema, type ExtractedTransaction } from "@finance/domain";

export interface OllamaServiceOptions {
  baseUrl: string;
  model: string;
  /** Injectable for testing — defaults to the global fetch. */
  fetchImpl?: typeof fetch;
  /** CPU inference can take several seconds — default 60s. */
  timeoutMs?: number;
}

interface OllamaGenerateResponse {
  response: string;
}

export class OllamaExtractionError extends Error {}

function buildPrompt(categoryNames: string[], currencyCodes: string[]): string {
  const categoryList = categoryNames.map((name) => `"${name}"`).join(", ");
  const currencyList = currencyCodes.join(", ");
  return `You are analyzing a screenshot from a phone banking/payment app. It may show
ONE transaction (a single push notification) or MULTIPLE transactions (a
transaction list/history screen, or several stacked notifications).

Find EVERY distinct transaction visible in the image and respond with ONLY a
JSON object of this exact shape — no prose, no markdown fences:
{"transactions": [{"category": string, "amount": number, "currency": string, "description": string}, ...]}

Rules:
- Return one array entry per distinct transaction. If there is only one, return an array with exactly one entry. If there is none, return {"transactions": []}.
- "category" MUST be exactly one of these values (copy one verbatim, do not invent a new one):
  ${categoryList}
- "amount" is the transaction amount as a plain positive number (no currency symbol, no thousands separators), e.g. 42.10
- "currency" MUST be one of: ${currencyList} — map the symbol/code shown (e.g. $ = USD, ₩ = KRW, RD$ = DOP) to one of these. If unclear, use the first listed currency.
- "description" is a short (max 60 characters) human-readable summary of the merchant/transaction, e.g. "Walmart grocery purchase".
Respond with ONLY the JSON object, matching the schema exactly.`;
}

export class OllamaService {
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(private readonly options: OllamaServiceOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 60_000;
  }

  async extractTransactions(
    imageBase64: string,
    categoryNames: string[],
    currencyCodes: string[],
  ): Promise<ExtractedTransaction[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    let res: Response;
    try {
      res = await this.fetchImpl(`${this.options.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model: this.options.model,
          prompt: buildPrompt(categoryNames, currencyCodes),
          images: [imageBase64],
          format: {
            type: "object",
            properties: {
              transactions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    category: { type: "string" },
                    amount: { type: "number" },
                    currency: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["category", "amount", "currency", "description"],
                },
              },
            },
            required: ["transactions"],
          },
          stream: false,
          options: { temperature: 0.1 },
        }),
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new OllamaExtractionError(`Ollama request timed out after ${this.timeoutMs}ms`);
      }
      throw new OllamaExtractionError(
        `Ollama request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      clearTimeout(timeout);
    }

    if (!res.ok) {
      throw new OllamaExtractionError(`Ollama API request failed: ${res.status}`);
    }

    let body: OllamaGenerateResponse;
    try {
      body = (await res.json()) as OllamaGenerateResponse;
    } catch {
      throw new OllamaExtractionError("Ollama API returned a non-JSON response");
    }

    let parsedResponse: unknown;
    try {
      parsedResponse = JSON.parse(body.response);
    } catch {
      throw new OllamaExtractionError("Ollama model response was not valid JSON");
    }

    const result = ExpenseExtractionResponseSchema.safeParse(parsedResponse);
    if (!result.success) {
      throw new OllamaExtractionError("Ollama model response did not match the expected schema");
    }

    return result.data.transactions;
  }
}
