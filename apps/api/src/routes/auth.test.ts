import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import { UserRepository } from "../repositories/userRepository.js";
import { AuthService } from "../services/authService.js";

describe("auth routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("finance-test");

    const users = new UserRepository(db);
    await users.ensureIndexes();
    await users.upsertByUsername({
      id: "seed-user-1",
      username: "hector",
      passwordHash: await AuthService.hashPassword("correct-horse-battery-staple"),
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
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects an unauthenticated request to /auth/me", async () => {
    const res = await app.inject({ method: "GET", url: "/auth/me" });
    expect(res.statusCode).toBe(401);
  });

  it("rejects an invalid login body", async () => {
    const res = await app.inject({ method: "POST", url: "/auth/login", payload: {} });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a wrong password", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { username: "hector", password: "wrong" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("logs in with correct credentials and can then access /auth/me", async () => {
    const loginRes = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { username: "hector", password: "correct-horse-battery-staple" },
    });
    expect(loginRes.statusCode).toBe(200);
    const body = loginRes.json() as { token: string; user: { id: string; username: string } };
    expect(body.user.username).toBe("hector");
    expect(typeof body.token).toBe("string");

    const meRes = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${body.token}` },
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json()).toMatchObject({ user: { id: "seed-user-1", username: "hector" } });
  });

  it("also authenticates via the httpOnly cookie set on login", async () => {
    const loginRes = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { username: "hector", password: "correct-horse-battery-staple" },
    });
    const setCookie = loginRes.headers["set-cookie"];
    expect(setCookie).toBeDefined();
    const cookieHeader = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    const cookiePair = cookieHeader?.split(";")[0];

    const meRes = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { cookie: cookiePair ?? "" },
    });
    expect(meRes.statusCode).toBe(200);
  });
});
