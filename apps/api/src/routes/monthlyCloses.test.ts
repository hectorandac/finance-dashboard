import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("monthly close routes", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let transportCategoryId: string;
  let groceriesCategoryId: string;
  let carFundId: string;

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
    const { categories } = categoriesRes.json() as { categories: { id: string; name: string }[] };
    transportCategoryId = categories.find((c) => c.name === "Transportation")!.id;
    groceriesCategoryId = categories.find((c) => c.name === "Groceries")!.id;

    const fundRes = await app.inject({
      method: "POST",
      url: "/funds",
      headers: auth(),
      payload: { name: "Car Fund" },
    });
    carFundId = (fundRes.json() as { fund: { id: string } }).fund.id;

    await app.inject({
      method: "POST",
      url: "/category-fund-links",
      headers: auth(),
      payload: { categoryId: transportCategoryId, fundId: carFundId, contributionPercent: 100 },
    });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "GET", url: "/monthly-closes" });
    expect(res.statusCode).toBe(401);
  });

  it("rejects an invalid create payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: { month: "not-a-month" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("previews an allocation without persisting it", async () => {
    const payload = {
      month: "2026-01",
      totalIncome: { amount: 3000, currency: "USD" },
      totalSaved: { amount: 1000, currency: "USD" },
      categoryEntries: [
        { categoryId: transportCategoryId, amount: { amount: 200, currency: "USD" } },
        { categoryId: groceriesCategoryId, amount: { amount: 800, currency: "USD" } },
      ],
    };

    const previewRes = await app.inject({
      method: "POST",
      url: "/monthly-closes/preview-allocation",
      headers: auth(),
      payload,
    });
    expect(previewRes.statusCode).toBe(200);
    const preview = previewRes.json() as { fundAllocations: { allocatedAmount: { amount: number } }[] };
    expect(preview.fundAllocations).toHaveLength(1);
    expect(preview.fundAllocations[0]?.allocatedAmount.amount).toBeCloseTo(200);

    const getRes = await app.inject({ method: "GET", url: "/monthly-closes/2026-01", headers: auth() });
    expect(getRes.statusCode).toBe(404);
  });

  it("rejects a category that doesn't belong to the owner", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: {
        month: "2026-02",
        totalIncome: { amount: 1000, currency: "USD" },
        totalSaved: { amount: 100, currency: "USD" },
        categoryEntries: [{ categoryId: "does-not-exist", amount: { amount: 100, currency: "USD" } }],
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it("rejects mismatched currencies within one close", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: {
        month: "2026-02",
        totalIncome: { amount: 1000, currency: "USD" },
        totalSaved: { amount: 100, currency: "KRW" },
        categoryEntries: [{ categoryId: groceriesCategoryId, amount: { amount: 100, currency: "USD" } }],
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it("closes a month and computes fund allocations from the linked category's expense share", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: {
        month: "2026-03",
        totalIncome: { amount: 3000, currency: "USD" },
        totalSaved: { amount: 1000, currency: "USD" },
        categoryEntries: [
          { categoryId: transportCategoryId, amount: { amount: 200, currency: "USD" } },
          { categoryId: groceriesCategoryId, amount: { amount: 800, currency: "USD" } },
        ],
      },
    });
    expect(res.statusCode).toBe(201);
    const { monthlyClose } = res.json() as {
      monthlyClose: {
        totalExpense: { amount: number };
        fundAllocations: { fundId: string; allocatedAmount: { amount: number } }[];
        categoryFundLinksAtClose: { contributionPercentAtClose: number }[];
      };
    };
    expect(monthlyClose.totalExpense.amount).toBeCloseTo(1000);
    expect(monthlyClose.fundAllocations).toHaveLength(1);
    expect(monthlyClose.fundAllocations[0]?.fundId).toBe(carFundId);
    expect(monthlyClose.fundAllocations[0]?.allocatedAmount.amount).toBeCloseTo(200);
    expect(monthlyClose.categoryFundLinksAtClose[0]?.contributionPercentAtClose).toBe(100);
  });

  it("409s when closing an already-closed month", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/monthly-closes",
      headers: auth(),
      payload: {
        month: "2026-03",
        totalIncome: { amount: 3000, currency: "USD" },
        totalSaved: { amount: 1000, currency: "USD" },
        categoryEntries: [{ categoryId: groceriesCategoryId, amount: { amount: 100, currency: "USD" } }],
      },
    });
    expect(res.statusCode).toBe(409);
  });

  it("404s when editing a month that was never closed", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/monthly-closes/2099-12",
      headers: auth(),
      payload: { totalSaved: { amount: 1, currency: "USD" } },
    });
    expect(res.statusCode).toBe(404);
  });

  describe("immutability and reconciliation", () => {
    const month = "2026-04";

    beforeAll(async () => {
      await app.inject({
        method: "POST",
        url: "/monthly-closes",
        headers: auth(),
        payload: {
          month,
          totalIncome: { amount: 3000, currency: "USD" },
          totalSaved: { amount: 1000, currency: "USD" },
          categoryEntries: [
            { categoryId: transportCategoryId, amount: { amount: 200, currency: "USD" } },
            { categoryId: groceriesCategoryId, amount: { amount: 800, currency: "USD" } },
          ],
        },
      });
    });

    it("keeps a closed month's category name/fund/percent unchanged after the live category and link are edited later", async () => {
      // Change the category name and the fund's contribution percent AFTER the month above was closed.
      await app.inject({
        method: "PATCH",
        url: `/categories/${transportCategoryId}`,
        headers: auth(),
        payload: { name: "Transportation (renamed)" },
      });
      await app.inject({
        method: "POST",
        url: "/category-fund-links",
        headers: auth(),
        payload: { categoryId: transportCategoryId, fundId: carFundId, contributionPercent: 10 },
      });

      const res = await app.inject({ method: "GET", url: `/monthly-closes/${month}`, headers: auth() });
      const { monthlyClose } = res.json() as {
        monthlyClose: {
          categoryEntries: { categoryNameAtClose: string }[];
          categoryFundLinksAtClose: { contributionPercentAtClose: number }[];
          fundAllocations: { allocatedAmount: { amount: number } }[];
        };
      };

      const transportEntry = monthlyClose.categoryEntries.find(
        (e) => e.categoryNameAtClose === "Transportation" || e.categoryNameAtClose === "Transportation (renamed)",
      );
      expect(transportEntry?.categoryNameAtClose).toBe("Transportation");
      expect(monthlyClose.categoryFundLinksAtClose[0]?.contributionPercentAtClose).toBe(100);
      expect(monthlyClose.fundAllocations[0]?.allocatedAmount.amount).toBeCloseTo(200);
    });

    it("recomputes allocations on edit using the month's own frozen link percentages, not today's live link", async () => {
      // Live link is now 10% (changed in the previous test) — the edit below must still use the
      // 100% that was frozen when this month was originally closed.
      const res = await app.inject({
        method: "PATCH",
        url: `/monthly-closes/${month}`,
        headers: auth(),
        payload: { totalSaved: { amount: 2000, currency: "USD" } },
      });
      expect(res.statusCode).toBe(200);
      const { monthlyClose } = res.json() as {
        monthlyClose: {
          totalSaved: { amount: number };
          fundAllocations: { allocatedAmount: { amount: number } }[];
          editHistory: { changedFields: string[] }[];
        };
      };
      expect(monthlyClose.totalSaved.amount).toBeCloseTo(2000);
      // Still 20% of expenses (200/1000) at 100% contribution -> 20% of the new $2000 = $400.
      expect(monthlyClose.fundAllocations[0]?.allocatedAmount.amount).toBeCloseTo(400);
      expect(monthlyClose.editHistory.length).toBeGreaterThan(0);
      expect(monthlyClose.editHistory.at(-1)?.changedFields).toContain("totalSaved");
    });

    it("recomputes allocation using today's live links only when explicitly requested via recompute-allocation", async () => {
      // Live link is 10% (changed at the top of this describe block); the frozen
      // categoryFundLinksAtClose is still 100% until this explicit action is called.
      const res = await app.inject({
        method: "POST",
        url: `/monthly-closes/${month}/recompute-allocation`,
        headers: auth(),
      });
      expect(res.statusCode).toBe(200);
      const { monthlyClose } = res.json() as {
        monthlyClose: {
          fundAllocations: { allocatedAmount: { amount: number } }[];
          categoryFundLinksAtClose: { contributionPercentAtClose: number }[];
          editHistory: { changedFields: string[] }[];
        };
      };
      expect(monthlyClose.categoryFundLinksAtClose[0]?.contributionPercentAtClose).toBe(10);
      // Transport is 20% of expenses ($200/$1000), now at 10% contribution -> 2% of $2000 saved = $40.
      expect(monthlyClose.fundAllocations[0]?.allocatedAmount.amount).toBeCloseTo(40);
      expect(monthlyClose.editHistory.at(-1)?.changedFields.join(" ")).toContain("recomputed");
    });

    it("404s recomputing a month that was never closed", async () => {
      const res = await app.inject({
        method: "POST",
        url: "/monthly-closes/2099-12/recompute-allocation",
        headers: auth(),
      });
      expect(res.statusCode).toBe(404);
    });

    it("preserves the frozen category name when correcting that category's amount", async () => {
      const res = await app.inject({
        method: "PATCH",
        url: `/monthly-closes/${month}`,
        headers: auth(),
        payload: {
          categoryEntries: [
            { categoryId: transportCategoryId, amount: { amount: 250, currency: "USD" } },
            { categoryId: groceriesCategoryId, amount: { amount: 800, currency: "USD" } },
          ],
        },
      });
      expect(res.statusCode).toBe(200);
      const { monthlyClose } = res.json() as {
        monthlyClose: { categoryEntries: { categoryNameAtClose: string; amount: { amount: number } }[] };
      };
      const transportEntry = monthlyClose.categoryEntries.find((e) => e.amount.amount === 250);
      expect(transportEntry?.categoryNameAtClose).toBe("Transportation");
    });
  });
});
