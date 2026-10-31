import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import { UserRepository } from "../repositories/userRepository.js";
import { AuthService } from "../services/authService.js";

describe("category routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let otherToken: string;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("finance-test");

    const users = new UserRepository(db);
    await users.ensureIndexes();
    await users.upsertByUsername({
      id: "user-1",
      username: "hector",
      passwordHash: await AuthService.hashPassword("password123"),
    });
    await users.upsertByUsername({
      id: "user-2",
      username: "other",
      passwordHash: await AuthService.hashPassword("password123"),
    });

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
    otherToken = app.jwt.sign({ id: "user-2", username: "other" });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    await db.collection("categories").deleteMany({});
  });

  function authHeader(t: string) {
    return { authorization: `Bearer ${t}` };
  }

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/categories" });
    expect(res.statusCode).toBe(401);
  });

  it("seeds default categories the first time a user lists them", async () => {
    const res = await app.inject({ method: "GET", url: "/categories", headers: authHeader(token) });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { categories: { name: string }[] };
    expect(body.categories.length).toBeGreaterThan(0);
    expect(body.categories.map((c) => c.name)).toContain("Groceries");
  });

  it("scopes categories to the requesting owner", async () => {
    await app.inject({ method: "GET", url: "/categories", headers: authHeader(token) });
    const res = await app.inject({ method: "GET", url: "/categories", headers: authHeader(otherToken) });
    const body = res.json() as { categories: { ownerId: string }[] };
    expect(body.categories.every((c) => c.ownerId === "user-2")).toBe(true);
  });

  it("creates a category with a monthly budget target", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/categories",
      headers: authHeader(token),
      payload: { name: "Gaming", monthlyBudgetTarget: { amount: 50, currency: "USD" } },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { category: { name: string; monthlyBudgetTarget: unknown } };
    expect(body.category.name).toBe("Gaming");
    expect(body.category.monthlyBudgetTarget).toEqual({ amount: 50, currency: "USD" });
  });

  it("rejects an invalid create payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/categories",
      headers: authHeader(token),
      payload: { name: "" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("updates a category", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/categories",
      headers: authHeader(token),
      payload: { name: "Temp" },
    });
    const { category } = createRes.json() as { category: { id: string } };

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/categories/${category.id}`,
      headers: authHeader(token),
      payload: { name: "Renamed" },
    });
    expect(updateRes.statusCode).toBe(200);
    expect((updateRes.json() as { category: { name: string } }).category.name).toBe("Renamed");
  });

  it("404s when updating another owner's category", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/categories",
      headers: authHeader(token),
      payload: { name: "Mine" },
    });
    const { category } = createRes.json() as { category: { id: string } };

    const res = await app.inject({
      method: "PATCH",
      url: `/categories/${category.id}`,
      headers: authHeader(otherToken),
      payload: { name: "Hijacked" },
    });
    expect(res.statusCode).toBe(404);
  });

  it("soft-deletes (deactivates) a category rather than removing it", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/categories",
      headers: authHeader(token),
      payload: { name: "ToDelete" },
    });
    const { category } = createRes.json() as { category: { id: string } };

    const deleteRes = await app.inject({
      method: "DELETE",
      url: `/categories/${category.id}`,
      headers: authHeader(token),
    });
    expect(deleteRes.statusCode).toBe(200);

    const listRes = await app.inject({ method: "GET", url: "/categories", headers: authHeader(token) });
    const { categories } = listRes.json() as { categories: { id: string }[] };
    expect(categories.some((c) => c.id === category.id)).toBe(false);

    const listAllRes = await app.inject({
      method: "GET",
      url: "/categories?includeInactive=true",
      headers: authHeader(token),
    });
    const { categories: allCategories } = listAllRes.json() as {
      categories: { id: string; active: boolean }[];
    };
    const deactivated = allCategories.find((c) => c.id === category.id);
    expect(deactivated?.active).toBe(false);
  });
});
