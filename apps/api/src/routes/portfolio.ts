import { moneyToOutput } from "@finance/domain";
import type { FastifyInstance } from "fastify";
import type { PortfolioHoldingSummary } from "../services/portfolioService.js";

function serializeRow(row: PortfolioHoldingSummary) {
  const { holding, quote, costBasis, marketValue, unrealizedGain, unrealizedGainPercent } = row;
  return {
    holding: {
      id: holding.id,
      symbol: holding.symbol,
      market: holding.market,
      assetType: holding.assetType,
      name: holding.name ?? null,
      quantity: holding.quantity,
    },
    quote: quote
      ? {
          price: quote.price,
          currency: quote.currency,
          changePercent: quote.changePercent ?? null,
          asOf: quote.asOf,
          stale: quote.stale,
        }
      : null,
    costBasis: moneyToOutput(costBasis),
    marketValue: marketValue ? moneyToOutput(marketValue) : null,
    unrealizedGain: unrealizedGain ? moneyToOutput(unrealizedGain) : null,
    unrealizedGainPercent,
  };
}

export async function portfolioRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/portfolio/summary", async (request) => {
    const summary = await app.portfolioService.getSummary(request.user.id);
    return {
      holdings: summary.holdings.map(serializeRow),
      totals: summary.totals,
    };
  });
}
