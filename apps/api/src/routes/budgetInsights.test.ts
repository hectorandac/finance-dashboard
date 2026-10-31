import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("budget insight routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let categoryId: string;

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

    const categoriesRes = await app.inject({ method: "GET", url: "/categories", headers: auth() });
    categoryId = (categoriesRes.json() as { categories: { id: string }[] }).categories[0]!.id;

    await app.inject({
      method: "PATCH",
      url: `/categories/${categoryId}`,
      headers: auth(),
      payload: { monthlyBudgetTarget: { amount: 100, currency: "USD" } },
    });

    for (const [month, amount] of [
      ["2026-01", 80],
      ["2026-02", 150],
    ] as const) {
      await app.inject({
        method: "POST",
        url: "/monthly-closes",
        headers: auth(),
        payload: {
          month,
          totalIncome: { amount: 1000, currency: "USD" },
          totalSaved: { amount: 100, currency: "USD" },
          categoryEntries: [{ categoryId, amount: { amount, currency: "USD" } }],
        },
      });
    }
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: `/budget-insights/${categoryId}` });
    expect(res.statusCode).toBe(401);
  });

  it("404s for a nonexistent category", async () => {
    const res = await app.inject({ method: "GET", url: "/budget-insights/does-not-exist", headers: auth() });
    expect(res.statusCode).toBe(404);
  });

  it("flags months that exceeded the current budget target without altering the recorded amounts", async () => {
    const res = await app.inject({ method: "GET", url: `/budget-insights/${categoryId}`, headers: auth() });
    expect(res.statusCode).toBe(200);
    const insight = res.json() as {
      monthlyBudgetTarget: { amount: number } | null;
      history: { month: string; amount: number; overBudget: boolean }[];
    };
    expect(insight.monthlyBudgetTarget?.amount).toBeCloseTo(100);
    const jan = insight.history.find((h) => h.month === "2026-01");
    const feb = insight.history.find((h) => h.month === "2026-02");
    expect(jan?.amount).toBeCloseTo(80);
    expect(jan?.overBudget).toBe(false);
    expect(feb?.amount).toBeCloseTo(150);
    expect(feb?.overBudget).toBe(true);
  });

  it("changing the target only affects future views, not history amounts", async () => {
    await app.inject({
      method: "PATCH",
      url: `/categories/${categoryId}`,
      headers: auth(),
      payload: { monthlyBudgetTarget: { amount: 200, currency: "USD" } },
    });

    const res = await app.inject({ method: "GET", url: `/budget-insights/${categoryId}`, headers: auth() });
    const insight = res.json() as {
      monthlyBudgetTarget: { amount: number } | null;
      history: { month: string; amount: number; overBudget: boolean }[];
    };
    expect(insight.monthlyBudgetTarget?.amount).toBeCloseTo(200);
    const feb = insight.history.find((h) => h.month === "2026-02");
    expect(feb?.amount).toBeCloseTo(150); // unchanged recorded figure
    expect(feb?.overBudget).toBe(false); // now under the raised target
  });
});
