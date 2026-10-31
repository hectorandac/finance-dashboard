import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("holdings routes", () => {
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
    const res = await app.inject({ method: "GET", url: "/holdings" });
    expect(res.statusCode).toBe(401);
  });

  it("creates, lists, updates, and deletes a holding", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/holdings",
      headers: auth(),
      payload: {
        symbol: "aapl",
        market: "us",
        assetType: "stock",
        quantity: 10,
        costBasis: { amount: 1000, currency: "USD" },
      },
    });
    expect(createRes.statusCode).toBe(201);
    const { holding } = createRes.json() as {
      holding: { id: string; symbol: string; market: string; costBasis: { amount: number } };
    };
    // symbol/market are normalized to uppercase by the domain schema.
    expect(holding.symbol).toBe("AAPL");
    expect(holding.market).toBe("US");
    expect(holding.costBasis.amount).toBe(1000);

    const listRes = await app.inject({ method: "GET", url: "/holdings", headers: auth() });
    const { holdings } = listRes.json() as { holdings: { id: string }[] };
    expect(holdings.some((h) => h.id === holding.id)).toBe(true);

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/holdings/${holding.id}`,
      headers: auth(),
      payload: { quantity: 15 },
    });
    expect(updateRes.statusCode).toBe(200);
    expect((updateRes.json() as { holding: { quantity: number } }).holding.quantity).toBe(15);

    const deleteRes = await app.inject({ method: "DELETE", url: `/holdings/${holding.id}`, headers: auth() });
    expect(deleteRes.statusCode).toBe(200);

    const notFoundRes = await app.inject({
      method: "PATCH",
      url: `/holdings/${holding.id}`,
      headers: auth(),
      payload: { quantity: 1 },
    });
    expect(notFoundRes.statusCode).toBe(404);
  });

  it("rejects an invalid payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/holdings",
      headers: auth(),
      payload: { symbol: "AAPL", market: "US", assetType: "bond", quantity: 1, costBasis: { amount: 1, currency: "USD" } },
    });
    expect(res.statusCode).toBe(400);
  });
});
