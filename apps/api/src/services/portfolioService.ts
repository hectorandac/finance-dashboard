import { holdingValue, type Holding, type Money } from "@finance/domain";
import type { HoldingRepository } from "../repositories/holdingRepository.js";
import type { CachedQuote, MarketDataService } from "./marketData/marketDataService.js";

export interface PortfolioHoldingSummary {
  holding: Holding;
  quote: CachedQuote | null;
  costBasis: Money;
  marketValue: Money | null;
  unrealizedGain: Money | null;
  unrealizedGainPercent: number | null;
}

export interface PortfolioCurrencyTotal {
  currency: string;
  costBasis: number;
  /** Only sums rows that have a live market value in this currency — never mixes currencies or fabricates a converted total (no FX endpoint for portfolio data). */
  marketValue: number;
}

export interface PortfolioSummary {
  holdings: PortfolioHoldingSummary[];
  totals: PortfolioCurrencyTotal[];
}

export class PortfolioService {
  constructor(
    private readonly holdings: HoldingRepository,
    private readonly marketData: MarketDataService,
  ) {}

  async getSummary(ownerId: string): Promise<PortfolioSummary> {
    const holdings = await this.holdings.listForOwner(ownerId);
    const quotes = await this.marketData.getCachedQuotes(
      holdings.map((h) => ({ symbol: h.symbol, market: h.market })),
    );
    const quoteByKey = new Map(quotes.map((q) => [`${q.market}:${q.symbol}`, q]));

    const rows: PortfolioHoldingSummary[] = holdings.map((holding) => {
      const quote = quoteByKey.get(`${holding.market}:${holding.symbol}`) ?? null;
      const value = holdingValue(holding, quote);
      return { holding, quote, ...value };
    });

    const totalsByCurrency = new Map<string, PortfolioCurrencyTotal>();
    const entry = (currency: string) => {
      let e = totalsByCurrency.get(currency);
      if (!e) {
        e = { currency, costBasis: 0, marketValue: 0 };
        totalsByCurrency.set(currency, e);
      }
      return e;
    };

    for (const row of rows) {
      entry(row.costBasis.currency).costBasis += row.costBasis.toMajorUnits();
      if (row.marketValue) {
        entry(row.marketValue.currency).marketValue += row.marketValue.toMajorUnits();
      }
    }

    return { holdings: rows, totals: [...totalsByCurrency.values()] };
  }
}
