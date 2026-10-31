import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("investment routes", () => {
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
    const res = await app.inject({ method: "GET", url: "/investment-tiers" });
    expect(res.statusCode).toBe(401);
  });

  it("seeds default Risky/Mid-Risk/No-Risk tiers on first list", async () => {
    const res = await app.inject({ method: "GET", url: "/investment-tiers", headers: auth() });
    expect(res.statusCode).toBe(200);
    const { tiers } = res.json() as { tiers: { name: string }[] };
    expect(tiers.map((t) => t.name).sort()).toEqual(["Mid-Risk", "No-Risk", "Risky"]);
  });

  it("creates an asset under a tier, rejects an asset under a nonexistent tier", async () => {
    const tiersRes = await app.inject({ method: "GET", url: "/investment-tiers", headers: auth() });
    const riskyTier = (tiersRes.json() as { tiers: { id: string; name: string }[] }).tiers.find(
      (t) => t.name === "Risky",
    )!;

    const badRes = await app.inject({
      method: "POST",
      url: "/assets",
      headers: auth(),
      payload: { tierId: "does-not-exist", name: "VTI", externalLinks: [] },
    });
    expect(badRes.statusCode).toBe(400);

    const res = await app.inject({
      method: "POST",
      url: "/assets",
      headers: auth(),
      payload: { tierId: riskyTier.id, name: "VTI", externalLinks: ["https://example.com"] },
    });
    expect(res.statusCode).toBe(201);
    const { asset } = res.json() as { asset: { id: string; tierId: string } };
    expect(asset.tierId).toBe(riskyTier.id);
  });

  it("records performance entries and surfaces a drift signal on the dashboard", async () => {
    const tiersRes = await app.inject({ method: "GET", url: "/investment-tiers", headers: auth() });
    const riskyTier = (tiersRes.json() as { tiers: { id: string; name: string; benchmarkPercent: number }[] }).tiers.find(
      (t) => t.name === "Risky",
    )!;
    const assetRes = await app.inject({
      method: "POST",
      url: "/assets",
      headers: auth(),
      payload: { tierId: riskyTier.id, name: "Drifting Pick", externalLinks: [] },
    });
    const { asset } = assetRes.json() as { asset: { id: string } };

    // Risky tier benchmark defaults to 12%; consistently underperforming at 4%.
    for (const month of ["2026-01", "2026-02", "2026-03"]) {
      const res = await app.inject({
        method: "POST",
        url: `/assets/${asset.id}/performance-entries`,
        headers: auth(),
        payload: { month, performancePercent: 4 },
      });
      expect(res.statusCode).toBe(201);
    }

    const dashboardRes = await app.inject({ method: "GET", url: "/investments/dashboard", headers: auth() });
    expect(dashboardRes.statusCode).toBe(200);
    const { assets } = dashboardRes.json() as {
      assets: { assetId: string; driftSignal: string; trailingAveragePercent: number }[];
    };
    const entry = assets.find((a) => a.assetId === asset.id);
    expect(entry?.trailingAveragePercent).toBeCloseTo(4);
    expect(entry?.driftSignal).toBe("significant-drift");
  });

  it("re-submitting the same asset+month overwrites the entry instead of duplicating it", async () => {
    const tiersRes = await app.inject({ method: "GET", url: "/investment-tiers", headers: auth() });
    const tier = (tiersRes.json() as { tiers: { id: string }[] }).tiers[0]!;
    const assetRes = await app.inject({
      method: "POST",
      url: "/assets",
      headers: auth(),
      payload: { tierId: tier.id, name: "Overwrite Test", externalLinks: [] },
    });
    const { asset } = assetRes.json() as { asset: { id: string } };

    await app.inject({
      method: "POST",
      url: `/assets/${asset.id}/performance-entries`,
      headers: auth(),
      payload: { month: "2026-05", performancePercent: 1 },
    });
    await app.inject({
      method: "POST",
      url: `/assets/${asset.id}/performance-entries`,
      headers: auth(),
      payload: { month: "2026-05", performancePercent: 9 },
    });

    const historyRes = await app.inject({
      method: "GET",
      url: `/assets/${asset.id}/performance-entries`,
      headers: auth(),
    });
    const { performanceEntries } = historyRes.json() as { performanceEntries: { performancePercent: number }[] };
    expect(performanceEntries).toHaveLength(1);
    expect(performanceEntries[0]?.performancePercent).toBe(9);
  });

  it("deleting a tier cascades to remove its assets", async () => {
    const tierRes = await app.inject({
      method: "POST",
      url: "/investment-tiers",
      headers: auth(),
      payload: { name: "Temp Tier", targetAllocationPercent: 10, benchmarkPercent: 5 },
    });
    const { tier } = tierRes.json() as { tier: { id: string } };
    const assetRes = await app.inject({
      method: "POST",
      url: "/assets",
      headers: auth(),
      payload: { tierId: tier.id, name: "Orphan Asset", externalLinks: [] },
    });
    const { asset } = assetRes.json() as { asset: { id: string } };

    await app.inject({ method: "DELETE", url: `/investment-tiers/${tier.id}`, headers: auth() });

    const assetsRes = await app.inject({ method: "GET", url: "/assets", headers: auth() });
    const { assets } = assetsRes.json() as { assets: { id: string }[] };
    expect(assets.some((a) => a.id === asset.id)).toBe(false);
  });

  describe("monthly close threading", () => {
    it("splits an investment contribution across tiers when closing a month", async () => {
      const categoriesRes = await app.inject({ method: "GET", url: "/categories", headers: auth() });
      const category = (categoriesRes.json() as { categories: { id: string }[] }).categories[0]!;

      const res = await app.inject({
        method: "POST",
        url: "/monthly-closes",
        headers: auth(),
        payload: {
          month: "2026-07",
          totalIncome: { amount: 5000, currency: "USD" },
          totalSaved: { amount: 1000, currency: "USD" },
          investmentContribution: { amount: 300, currency: "USD" },
          categoryEntries: [{ categoryId: category.id, amount: { amount: 100, currency: "USD" } }],
        },
      });
      expect(res.statusCode).toBe(201);
      const { monthlyClose } = res.json() as {
        monthlyClose: {
          investmentContribution: { amount: number } | null;
          investmentAllocations: { allocatedAmount: { amount: number } }[];
        };
      };
      expect(monthlyClose.investmentContribution?.amount).toBeCloseTo(300);
      const total = monthlyClose.investmentAllocations.reduce((sum, a) => sum + a.allocatedAmount.amount, 0);
      expect(total).toBeCloseTo(300);
    });
  });
});
