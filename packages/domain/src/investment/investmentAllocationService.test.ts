import { describe, expect, it } from "vitest";
import { Money } from "../money/money.js";
import { computeInvestmentAllocations } from "./investmentAllocationService.js";

function usd(amount: number) {
  return Money.fromMajorUnits(amount, "USD");
}

describe("computeInvestmentAllocations", () => {
  it("splits the full contribution across tiers by target allocation percent", () => {
    const result = computeInvestmentAllocations(
      [
        { tierId: "no-risk", targetAllocationPercent: 30 },
        { tierId: "mid-risk", targetAllocationPercent: 40 },
        { tierId: "risky", targetAllocationPercent: 30 },
      ],
      usd(1000),
    );
    expect(result).toHaveLength(3);
    const total = result.reduce((sum, r) => sum + r.allocatedAmount.minorUnits, 0);
    expect(total).toBe(100000); // exactly $1000.00, the whole contribution is placed
    expect(result.find((r) => r.tierId === "mid-risk")?.allocatedAmount.toMajorUnits()).toBeCloseTo(400);
  });

  it("excludes zero-weight tiers", () => {
    const result = computeInvestmentAllocations(
      [
        { tierId: "a", targetAllocationPercent: 100 },
        { tierId: "b", targetAllocationPercent: 0 },
      ],
      usd(500),
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.tierId).toBe("a");
  });

  it("returns [] when there are no tiers", () => {
    expect(computeInvestmentAllocations([], usd(500))).toEqual([]);
  });

  it("normalizes even if target percentages don't sum to 100", () => {
    // 50/50 relative split regardless of the fact these only sum to 60
    const result = computeInvestmentAllocations(
      [
        { tierId: "a", targetAllocationPercent: 30 },
        { tierId: "b", targetAllocationPercent: 30 },
      ],
      usd(100),
    );
    expect(result.find((r) => r.tierId === "a")?.allocatedAmount.toMajorUnits()).toBeCloseTo(50);
  });
});
