import { listCurrencies } from "@finance/domain";
import type { FastifyInstance } from "fastify";

export async function currencyRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", app.authenticate);

  app.get("/currencies", async () => {
    const rates = await app.fxService.getRates();
    return {
      currencies: listCurrencies(),
      rates: { base: rates.base, rates: rates.rates, fetchedAt: rates.fetchedAt },
    };
  });
}
