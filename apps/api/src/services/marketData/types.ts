export interface QuoteResult {
  symbol: string;
  market: string;
  price: number;
  currency: string;
  changePercent?: number;
}

export interface SymbolRef {
  symbol: string;
  market: string;
}

export class MarketDataFetchError extends Error {
  constructor(
    message: string,
    public readonly providerId: string,
  ) {
    super(message);
  }
}

/** One quote source. Both real adapters (Twelve Data, iTick) and tests implement this. */
export interface MarketDataProvider {
  readonly id: string;
  getQuotes(symbols: SymbolRef[]): Promise<QuoteResult[]>;
}
