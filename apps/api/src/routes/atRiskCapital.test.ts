import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("at-risk capital routes", () => {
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

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/at-risk-capital" });
    expect(res.statusCode).toBe(401);
  });

  it("creates an entry defaulting to outstanding status", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/at-risk-capital",
      headers: auth(),
      payload: {
        description: "Lent to cousin for car repair",
        principal: { amount: 500, currency: "USD" },
        dateLent: "2026-01-15",
        counterparty: "Cousin",
      },
    });
    expect(res.statusCode).toBe(201);
    const { entry } = res.json() as { entry: { status: string; principal: { amount: number } } };
    expect(entry.status).toBe("outstanding");
    expect(entry.principal.amount).toBeCloseTo(500);
  });

  it("rejects an invalid create payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/at-risk-capital",
      headers: auth(),
      payload: { description: "" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("updates status to returned", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/at-risk-capital",
      headers: auth(),
      payload: {
        description: "Loan to friend",
        principal: { amount: 200, currency: "USD" },
        dateLent: "2026-02-01",
      },
    });
    const { entry } = createRes.json() as { entry: { id: string } };

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/at-risk-capital/${entry.id}`,
      headers: auth(),
      payload: { status: "returned" },
    });
    expect(updateRes.statusCode).toBe(200);
    expect((updateRes.json() as { entry: { status: string } }).entry.status).toBe("returned");
  });

  it("deletes an entry", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/at-risk-capital",
      headers: auth(),
      payload: {
        description: "To delete",
        principal: { amount: 50, currency: "USD" },
        dateLent: "2026-03-01",
      },
    });
    const { entry } = createRes.json() as { entry: { id: string } };

    const deleteRes = await app.inject({
      method: "DELETE",
      url: `/at-risk-capital/${entry.id}`,
      headers: auth(),
    });
    expect(deleteRes.statusCode).toBe(200);

    const listRes = await app.inject({ method: "GET", url: "/at-risk-capital", headers: auth() });
    const { entries } = listRes.json() as { entries: { id: string }[] };
    expect(entries.some((e) => e.id === entry.id)).toBe(false);
  });
});
