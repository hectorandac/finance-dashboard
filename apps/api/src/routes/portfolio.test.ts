import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("portfolio routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("finance-test");

    app = await buildApp({
      db,
      webOrigin: "http://localhost:3000",
      jwtSecret: "test-secret-test-secret-test-secret",
      fxApiBaseUrl: "http://localhost:0/unused",
      fxCacheTtlHours: 24,
      ollamaBaseUrl: "http://localhost:0/unused",
      ollamaModel: "test-model",
      marketDataPollIntervalMinutes: 5,
    });
    token = app.jwt.sign({ id: "user-1", username: "hector" });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("returns an empty summary with no holdings", async () => {
    const res = await app.inject({ method: "GET", url: "/portfolio/summary", headers: auth() });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ holdings: [], totals: [] });
  });

  it("computes market value and unrealized gain once a quote is cached, and reports a gap when none is", async () => {
    const withQuoteRes = await app.inject({
      method: "POST",
      url: "/holdings",
      headers: auth(),
      payload: { symbol: "AAPL", market: "US", assetType: "stock", quantity: 10, costBasis: { amount: 1000, currency: "USD" } },
    });
    const { holding: withQuote } = withQuoteRes.json() as { holding: { id: string } };

    await app.inject({
      method: "POST",
      url: "/holdings",
      headers: auth(),
      payload: { symbol: "NOQUOTE", market: "US", assetType: "etf", quantity: 5, costBasis: { amount: 500, currency: "USD" } },
    });

    // No live provider is configured in this test — seed the cache directly,
    // the same way the poller would after a real fetch.
    await app.quoteCacheRepository.upsertMany([
      { symbol: "AAPL", market: "US", price: 150, currency: "USD", asOf: new Date() },
    ]);

    const res = await app.inject({ method: "GET", url: "/portfolio/summary", headers: auth() });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      holdings: {
        holding: { id: string; symbol: string };
        quote: { price: number } | null;
        marketValue: { amount: number } | null;
        unrealizedGain: { amount: number } | null;
        unrealizedGainPercent: number | null;
      }[];
      totals: { currency: string; costBasis: number; marketValue: number }[];
    };

    const aaplRow = body.holdings.find((h) => h.holding.id === withQuote.id)!;
    expect(aaplRow.marketValue?.amount).toBe(1500);
    expect(aaplRow.unrealizedGain?.amount).toBe(500);
    expect(aaplRow.unrealizedGainPercent).toBe(50);

    const noQuoteRow = body.holdings.find((h) => h.holding.symbol === "NOQUOTE")!;
    expect(noQuoteRow.quote).toBeNull();
    expect(noQuoteRow.marketValue).toBeNull();

    const usdTotals = body.totals.find((t) => t.currency === "USD")!;
    expect(usdTotals.costBasis).toBe(1500); // both holdings' cost basis
    expect(usdTotals.marketValue).toBe(1500); // only the AAPL row has a live market value
  });
});
