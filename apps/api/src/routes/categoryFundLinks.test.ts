import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("category-fund-link routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let categoryId: string;
  let fundAId: string;
  let fundBId: string;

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

    const categoriesRes = await app.inject({
      method: "GET",
      url: "/categories",
      headers: { authorization: `Bearer ${token}` },
    });
    categoryId = (categoriesRes.json() as { categories: { id: string }[] }).categories[0]!.id;

    const fundA = await app.inject({
      method: "POST",
      url: "/funds",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: "Fund A" },
    });
    fundAId = (fundA.json() as { fund: { id: string } }).fund.id;

    const fundB = await app.inject({
      method: "POST",
      url: "/funds",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: "Fund B" },
    });
    fundBId = (fundB.json() as { fund: { id: string } }).fund.id;
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    await db.collection("categoryFundLinks").deleteMany({});
  });

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  it("rejects linking to a nonexistent fund", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: "does-not-exist", contributionPercent: 50 },
    });
    expect(res.statusCode).toBe(400);
  });

  it("creates a link between a category and a fund", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 100 },
    });
    expect(res.statusCode).toBe(201);
    const { link } = res.json() as { link: { categoryId: string; fundId: string } };
    expect(link.categoryId).toBe(categoryId);
    expect(link.fundId).toBe(fundAId);
  });

  it("links the same category to two different funds at once (many-to-many)", async () => {
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 60 },
    });
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundBId, contributionPercent: 40 },
    });

    const listRes = await app.inject({ method: "GET", url: "/category-fund-links", headers: auth() });
    const { links } = listRes.json() as { links: { categoryId: string; fundId: string }[] };
    expect(links).toHaveLength(2);
    expect(links.map((l) => l.fundId).sort()).toEqual([fundAId, fundBId].sort());
  });

  it("re-linking the same (category, fund) pair updates its percentage in place instead of adding a duplicate", async () => {
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 60 },
    });
    const res = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 80 },
    });
    expect(res.statusCode).toBe(201);

    const listRes = await app.inject({ method: "GET", url: "/category-fund-links", headers: auth() });
    const { links } = listRes.json() as { links: { fundId: string; contributionPercent: number }[] };
    expect(links).toHaveLength(1);
    expect(links[0]?.contributionPercent).toBe(80);
  });

  it("rejects a link that would push the category's total contribution over 100%", async () => {
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 80 },
    });
    const res = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundBId, contributionPercent: 30 },
    });
    expect(res.statusCode).toBe(400);

    const listRes = await app.inject({ method: "GET", url: "/category-fund-links", headers: auth() });
    expect((listRes.json() as { links: unknown[] }).links).toHaveLength(1);
  });

  it("rejects a PATCH that would push the category's total contribution over 100%", async () => {
    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 60 },
    });
    const createRes = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundBId, contributionPercent: 30 },
    });
    const { link } = createRes.json() as { link: { id: string } };

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/category-fund-links/${link.id}`,
      headers: auth(),
      payload: { contributionPercent: 50 },
    });
    expect(updateRes.statusCode).toBe(400);
  });

  it("updates the contribution percent on an existing link", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 100 },
    });
    const { link } = createRes.json() as { link: { id: string } };

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/category-fund-links/${link.id}`,
      headers: auth(),
      payload: { contributionPercent: 40 },
    });
    expect(updateRes.statusCode).toBe(200);
    expect((updateRes.json() as { link: { contributionPercent: number } }).link.contributionPercent).toBe(
      40,
    );
  });

  it("deletes a link", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId, fundId: fundAId, contributionPercent: 100 },
    });
    const { link } = createRes.json() as { link: { id: string } };

    const deleteRes = await app.inject({
      method: "DELETE",
      url: `/category-fund-links/${link.id}`,
      headers: auth(),
    });
    expect(deleteRes.statusCode).toBe(200);

    const listRes = await app.inject({ method: "GET", url: "/category-fund-links", headers: auth() });
    expect((listRes.json() as { links: unknown[] }).links).toHaveLength(0);
  });
});
