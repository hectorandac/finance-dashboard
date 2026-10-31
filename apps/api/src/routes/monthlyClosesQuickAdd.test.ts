import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("monthly close quick-add", () => {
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
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("creates the month with placeholder zero income/saved on first quick-add", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes/2026-10/quick-add",
      headers: auth(),
      payload: { categoryId, amount: { amount: 12.5, currency: "USD" } },
    });
    expect(res.statusCode).toBe(200);
    const { monthlyClose } = res.json() as {
      monthlyClose: {
        totalIncome: { amount: number };
        totalSaved: { amount: number };
        categoryEntries: { categoryId: string; amount: { amount: number } }[];
      };
    };
    expect(monthlyClose.totalIncome.amount).toBe(0);
    expect(monthlyClose.totalSaved.amount).toBe(0);
    expect(monthlyClose.categoryEntries).toHaveLength(1);
    expect(monthlyClose.categoryEntries[0]?.amount.amount).toBeCloseTo(12.5);
  });

  it("accumulates additional quick-adds into the same category", async () => {
    await app.inject({
      method: "POST",
      url: "/monthly-closes/2026-10/quick-add",
      headers: auth(),
      payload: { categoryId, amount: { amount: 7.5, currency: "USD" } },
    });
    const res = await app.inject({ method: "GET", url: "/monthly-closes/2026-10", headers: auth() });
    const { monthlyClose } = res.json() as {
      monthlyClose: { categoryEntries: { categoryId: string; amount: { amount: number } }[] };
    };
    expect(monthlyClose.categoryEntries).toHaveLength(1);
    expect(monthlyClose.categoryEntries[0]?.amount.amount).toBeCloseTo(20); // 12.5 + 7.5
  });

  it("preserves totalIncome/totalSaved set later by a real month-end close/edit", async () => {
    await app.inject({
      method: "PATCH",
      url: "/monthly-closes/2026-10",
      headers: auth(),
      payload: { totalIncome: { amount: 3000, currency: "USD" }, totalSaved: { amount: 500, currency: "USD" } },
    });

    await app.inject({
      method: "POST",
      url: "/monthly-closes/2026-10/quick-add",
      headers: auth(),
      payload: { categoryId, amount: { amount: 5, currency: "USD" } },
    });

    const res = await app.inject({ method: "GET", url: "/monthly-closes/2026-10", headers: auth() });
    const { monthlyClose } = res.json() as {
      monthlyClose: { totalIncome: { amount: number }; totalSaved: { amount: number } };
    };
    expect(monthlyClose.totalIncome.amount).toBeCloseTo(3000);
    expect(monthlyClose.totalSaved.amount).toBeCloseTo(500);
  });

  it("adds a new category entry alongside existing ones without disturbing them", async () => {
    const categoriesRes = await app.inject({ method: "GET", url: "/categories", headers: auth() });
    const otherCategory = (categoriesRes.json() as { categories: { id: string }[] }).categories[1]!;

    await app.inject({
      method: "POST",
      url: "/monthly-closes/2026-10/quick-add",
      headers: auth(),
      payload: { categoryId: otherCategory.id, amount: { amount: 42, currency: "USD" } },
    });

    const res = await app.inject({ method: "GET", url: "/monthly-closes/2026-10", headers: auth() });
    const { monthlyClose } = res.json() as {
      monthlyClose: { categoryEntries: { categoryId: string; amount: { amount: number } }[] };
    };
    expect(monthlyClose.categoryEntries).toHaveLength(2);
    const original = monthlyClose.categoryEntries.find((e) => e.categoryId === categoryId);
    expect(original?.amount.amount).toBeCloseTo(25); // unchanged by the new category's add
  });
});
