import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

const FAKE_RATES = { result: "success", base_code: "USD", rates: { USD: 1, KRW: 1300, DOP: 59 } };

describe("currency and dashboard summary routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let fetchMock: ReturnType<typeof vi.fn>;

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("finance-test");

    fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => FAKE_RATES,
    })) as unknown as ReturnType<typeof vi.fn>;

    app = await buildApp({
      db,
      webOrigin: "http://localhost:3000",
      jwtSecret: "test-secret-test-secret-test-secret",
      fxApiBaseUrl: "https://fake-fx.test/v6/latest",
      fxCacheTtlHours: 24,
      ollamaBaseUrl: "http://localhost:0/unused",
      ollamaModel: "test-model",
      marketDataPollIntervalMinutes: 5,
      fxFetchImpl: fetchMock as unknown as typeof fetch,
    });
    token = app.jwt.sign({ id: "user-1", username: "hector" });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/currencies" });
    expect(res.statusCode).toBe(401);
  });

  it("fetches and caches FX rates on first request", async () => {
    const res = await app.inject({ method: "GET", url: "/currencies", headers: auth() });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { currencies: { code: string }[]; rates: { base: string; rates: Record<string, number> } };
    expect(body.currencies.map((c) => c.code).sort()).toEqual(["DOP", "KRW", "USD"]);
    expect(body.rates.base).toBe("USD");
    expect(body.rates.rates.KRW).toBe(1300);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reuses the cached snapshot on a second request instead of refetching", async () => {
    const before = fetchMock.mock.calls.length;
    await app.inject({ method: "GET", url: "/currencies", headers: auth() });
    expect(fetchMock).toHaveBeenCalledTimes(before); // no new fetch: cache hit
  });

  it("summarizes funds/investments/at-risk totals converted to one reference currency", async () => {
    // Set up: category linked to a fund, close a month, add at-risk capital.
    const categoriesRes = await app.inject({ method: "GET", url: "/categories", headers: auth() });
    const category = (categoriesRes.json() as { categories: { id: string }[] }).categories[0]!;
    const fundRes = await app.inject({
      method: "POST",
      url: "/funds",
      headers: auth(),
      payload: { name: "Test Fund" },
    });
    const fund = (fundRes.json() as { fund: { id: string } }).fund;
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId: category.id, fundId: fund.id, contributionPercent: 100 },
    });
    await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: {
        month: "2026-09",
        totalIncome: { amount: 1000, currency: "USD" },
        totalSaved: { amount: 100, currency: "USD" },
        categoryEntries: [{ categoryId: category.id, amount: { amount: 100, currency: "USD" } }],
      },
    });
    await app.inject({
      method: "POST",
      url: "/at-risk-capital",
      headers: auth(),
      payload: {
        description: "Lent out",
        principal: { amount: 59, currency: "DOP" }, // = $1 at the fake rate
        dateLent: "2026-01-01",
      },
    });

    const res = await app.inject({
      method: "GET",
      url: "/dashboard/summary?currency=USD",
      headers: auth(),
    });
    expect(res.statusCode).toBe(200);
    const summary = res.json() as {
      referenceCurrency: string;
      fundsTotal: { amount: number; currency: string };
      atRiskTotal: { amount: number; currency: string };
    };
    expect(summary.referenceCurrency).toBe("USD");
    expect(summary.fundsTotal.amount).toBeCloseTo(100);
    expect(summary.atRiskTotal.amount).toBeCloseTo(1);
  });
});
