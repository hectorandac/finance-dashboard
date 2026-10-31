import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("fund routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;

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

  beforeEach(async () => {
    await db.collection("funds").deleteMany({});
    await db.collection("categoryFundLinks").deleteMany({});
  });

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/funds" });
    expect(res.statusCode).toBe(401);
  });

  it("creates, lists, updates, and deletes a fund", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/funds",
      headers: auth(),
      payload: { name: "Transportation Fund" },
    });
    expect(createRes.statusCode).toBe(201);
    const { fund } = createRes.json() as { fund: { id: string; name: string } };
    expect(fund.name).toBe("Transportation Fund");

    const listRes = await app.inject({ method: "GET", url: "/funds", headers: auth() });
    expect((listRes.json() as { funds: unknown[] }).funds).toHaveLength(1);

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/funds/${fund.id}`,
      headers: auth(),
      payload: { name: "Car Fund" },
    });
    expect((updateRes.json() as { fund: { name: string } }).fund.name).toBe("Car Fund");

    const deleteRes = await app.inject({ method: "DELETE", url: `/funds/${fund.id}`, headers: auth() });
    expect(deleteRes.statusCode).toBe(200);

    const listAfterRes = await app.inject({ method: "GET", url: "/funds", headers: auth() });
    expect((listAfterRes.json() as { funds: unknown[] }).funds).toHaveLength(0);
  });

  it("deleting a fund also removes category links pointing at it", async () => {
    const fundRes = await app.inject({
      method: "POST",
      url: "/funds",
      headers: auth(),
      payload: { name: "Fund A" },
    });
    const { fund } = fundRes.json() as { fund: { id: string } };

    const categoryRes = await app.inject({ method: "GET", url: "/categories", headers: auth() });
    const { categories } = categoryRes.json() as { categories: { id: string }[] };
    const category = categories[0]!;

    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId: category.id, fundId: fund.id, contributionPercent: 100 },
    });

    await app.inject({ method: "DELETE", url: `/funds/${fund.id}`, headers: auth() });

    const linksRes = await app.inject({ method: "GET", url: "/category-fund-links", headers: auth() });
    expect((linksRes.json() as { links: unknown[] }).links).toHaveLength(0);
  });
});
