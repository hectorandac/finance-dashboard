import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("local expense sync routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let otherToken: string;

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  function otherAuth() {
    return { authorization: `Bearer ${otherToken}` };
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
    otherToken = app.jwt.sign({ id: "user-2", username: "someone-else" });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/local-expense-sync/2026-08" });
    expect(res.statusCode).toBe(401);
  });

  it("returns 400 for an invalid month format", async () => {
    const putRes = await app.inject({
      method: "PUT",
      url: "/local-expense-sync/2026-8",
      headers: auth(),
      payload: { categoryEntries: [] },
    });
    expect(putRes.statusCode).toBe(400);

    const getRes = await app.inject({
      method: "GET",
      url: "/local-expense-sync/not-a-month",
      headers: auth(),
    });
    expect(getRes.statusCode).toBe(400);
  });

  it("returns 400 for an invalid body", async () => {
    const res = await app.inject({
      method: "PUT",
      url: "/local-expense-sync/2026-08",
      headers: auth(),
      payload: { categoryEntries: [{ categoryId: "cat-1" }] },
    });
    expect(res.statusCode).toBe(400);
  });

  it("returns draft: null when nothing has been synced yet", async () => {
    const res = await app.inject({ method: "GET", url: "/local-expense-sync/2026-08", headers: auth() });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ draft: null });
  });

  it("PUT then GET round-trips a draft", async () => {
    const putRes = await app.inject({
      method: "PUT",
      url: "/local-expense-sync/2026-08",
      headers: auth(),
      payload: {
        categoryEntries: [
          { categoryId: "cat-groceries", amount: { amount: 125.5, currency: "USD" } },
          { categoryId: "cat-transport", amount: { amount: 40, currency: "USD" } },
        ],
      },
    });
    expect(putRes.statusCode).toBe(200);
    const putBody = putRes.json() as {
      draft: { month: string; categoryEntries: { categoryId: string; amount: { amount: number; currency: string } }[] };
    };
    expect(putBody.draft.month).toBe("2026-08");
    expect(putBody.draft.categoryEntries).toHaveLength(2);

    const getRes = await app.inject({ method: "GET", url: "/local-expense-sync/2026-08", headers: auth() });
    expect(getRes.statusCode).toBe(200);
    const getBody = getRes.json() as {
      draft: { month: string; categoryEntries: { categoryId: string; amount: { amount: number; currency: string } }[] };
    };
    expect(getBody.draft.month).toBe("2026-08");
    const grocery = getBody.draft.categoryEntries.find((e) => e.categoryId === "cat-groceries");
    expect(grocery?.amount).toEqual({ amount: 125.5, currency: "USD" });
  });

  it("a second owner's token sees draft: null (ownerId scoping)", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/local-expense-sync/2026-08",
      headers: otherAuth(),
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ draft: null });
  });

  it("upserting the same month again overwrites the previous entries wholesale", async () => {
    const res = await app.inject({
      method: "PUT",
      url: "/local-expense-sync/2026-08",
      headers: auth(),
      payload: {
        categoryEntries: [{ categoryId: "cat-groceries", amount: { amount: 200, currency: "USD" } }],
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { draft: { categoryEntries: unknown[] } };
    expect(body.draft.categoryEntries).toHaveLength(1);
  });
});
