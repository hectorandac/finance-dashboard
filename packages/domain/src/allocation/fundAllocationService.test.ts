import { describe, expect, it } from "vitest";
import { Money } from "../money/money.js";
import { computeFundAllocations } from "./fundAllocationService.js";

function usd(amount: number) {
  return Money.fromMajorUnits(amount, "USD");
}

describe("computeFundAllocations", () => {
  it("allocates a fund's cut proportional to its category's expense share", () => {
    // Transportation is 20% of expenses, 1:1 contribution -> 20% of savings
    const result = computeFundAllocations(
      [
        { categoryId: "transport", amount: usd(200) },
        { categoryId: "groceries", amount: usd(800) },
      ],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 100 }],
      usd(1000),
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.fundId).toBe("car-fund");
    expect(result[0]?.sharePercent).toBeCloseTo(20);
    expect(result[0]?.allocatedAmount.toMajorUnits()).toBeCloseTo(200);
  });

  it("scales by the link's contributionPercent, not just the expense share", () => {
    // Transportation is 20% of expenses, but contributionPercent is 50% -> 10% of savings
    const result = computeFundAllocations(
      [
        { categoryId: "transport", amount: usd(200) },
        { categoryId: "groceries", amount: usd(800) },
      ],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 50 }],
      usd(1000),
    );

    expect(result[0]?.sharePercent).toBeCloseTo(10);
    expect(result[0]?.allocatedAmount.toMajorUnits()).toBeCloseTo(100);
  });

  it("excludes categories with no linked fund", () => {
    const result = computeFundAllocations(
      [
        { categoryId: "transport", amount: usd(200) },
        { categoryId: "unlinked", amount: usd(800) },
      ],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 100 }],
      usd(1000),
    );
    expect(result).toHaveLength(1);
    expect(result.map((r) => r.categoryId)).toEqual(["transport"]);
  });

  it("splits a fund fed by two categories into two auditable snapshot rows summing correctly", () => {
    const result = computeFundAllocations(
      [
        { categoryId: "gas", amount: usd(100) },
        { categoryId: "car-wash", amount: usd(100) },
        { categoryId: "groceries", amount: usd(800) },
      ],
      [
        { categoryId: "gas", fundId: "car-fund", contributionPercent: 100 },
        { categoryId: "car-wash", fundId: "car-fund", contributionPercent: 100 },
      ],
      usd(1000),
    );

    expect(result).toHaveLength(2);
    const totalAllocated = result.reduce((sum, r) => sum + r.allocatedAmount.minorUnits, 0);
    expect(totalAllocated).toBe(20000); // $200.00 total to car-fund across both rows
  });

  it("splits one category's expense share across multiple linked funds (many-to-many)", () => {
    // Transportation is 20% of expenses; 80% of that goes to car-fund, 20% to general-fund
    const result = computeFundAllocations(
      [
        { categoryId: "transport", amount: usd(200) },
        { categoryId: "groceries", amount: usd(800) },
      ],
      [
        { categoryId: "transport", fundId: "car-fund", contributionPercent: 80 },
        { categoryId: "transport", fundId: "general-fund", contributionPercent: 20 },
      ],
      usd(1000),
    );

    expect(result).toHaveLength(2);
    const carLine = result.find((r) => r.fundId === "car-fund");
    const generalLine = result.find((r) => r.fundId === "general-fund");
    expect(carLine?.sharePercent).toBeCloseTo(16); // 20% * 80%
    expect(generalLine?.sharePercent).toBeCloseTo(4); // 20% * 20%
    const total = result.reduce((sum, r) => sum + r.allocatedAmount.minorUnits, 0);
    expect(total).toBe(20000); // exactly $200.00 (16% + 4% of $1000) across both funds
  });

  it("returns [] when there are no categories", () => {
    expect(computeFundAllocations([], [], usd(1000))).toEqual([]);
  });

  it("returns [] when total expense is zero (nothing to proportion against)", () => {
    const result = computeFundAllocations(
      [{ categoryId: "transport", amount: usd(0) }],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 100 }],
      usd(1000),
    );
    expect(result).toEqual([]);
  });

  it("allocates zero to every linked category when totalSaved is zero", () => {
    const result = computeFundAllocations(
      [{ categoryId: "transport", amount: usd(200) }],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 100 }],
      usd(0),
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.allocatedAmount.isZero()).toBe(true);
  });

  it("allocates zero (never negative) to every linked category during a deficit month", () => {
    // Spent more than was saved this month — nothing to route into funds.
    const result = computeFundAllocations(
      [{ categoryId: "transport", amount: usd(200) }],
      [{ categoryId: "transport", fundId: "car-fund", contributionPercent: 100 }],
      usd(-500),
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.allocatedAmount.isZero()).toBe(true);
    expect(result[0]?.allocatedAmount.minorUnits).toBeGreaterThanOrEqual(0);
  });

  it("sums allocated amounts across all funds to exactly totalSaved (no rounding drift)", () => {
    const result = computeFundAllocations(
      [
        { categoryId: "a", amount: usd(333.33) },
        { categoryId: "b", amount: usd(333.33) },
        { categoryId: "c", amount: usd(333.34) },
      ],
      [
        { categoryId: "a", fundId: "fund-a", contributionPercent: 100 },
        { categoryId: "b", fundId: "fund-b", contributionPercent: 100 },
        { categoryId: "c", fundId: "fund-c", contributionPercent: 100 },
      ],
      usd(1000),
    );
    const total = result.reduce((sum, r) => sum + r.allocatedAmount.minorUnits, 0);
    expect(total).toBe(100000); // exactly $1000.00
  });
});
