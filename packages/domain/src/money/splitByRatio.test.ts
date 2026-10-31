import { describe, expect, it } from "vitest";
import { Money } from "./money.js";
import { splitByRatio } from "./splitByRatio.js";

function sum(results: { amount: Money }[]): number {
  return results.reduce((total, r) => total + r.amount.minorUnits, 0);
}

describe("splitByRatio", () => {
  it("splits evenly across equal weights", () => {
    const total = Money.fromMajorUnits(100, "USD");
    const result = splitByRatio(total, [
      { key: "a", weight: 1 },
      { key: "b", weight: 1 },
    ]);
    expect(sum(result)).toBe(total.minorUnits);
    expect(result.find((r) => r.key === "a")?.amount.toMajorUnits()).toBeCloseTo(50);
  });

  it("always sums exactly back to the input total despite rounding (largest remainder)", () => {
    // 100.00 split three ways by equal weight = 33.33, 33.33, 33.34 (not 33.33 x3)
    const total = Money.fromMajorUnits(100, "USD");
    const result = splitByRatio(total, [
      { key: "a", weight: 1 },
      { key: "b", weight: 1 },
      { key: "c", weight: 1 },
    ]);
    expect(sum(result)).toBe(total.minorUnits);
    const amounts = result.map((r) => r.amount.minorUnits).sort((a, b) => a - b);
    expect(amounts).toEqual([3333, 3333, 3334]);
  });

  it("gives a zero-weight item exactly zero", () => {
    const total = Money.fromMajorUnits(100, "USD");
    const result = splitByRatio(total, [
      { key: "a", weight: 1 },
      { key: "b", weight: 0 },
    ]);
    expect(result.find((r) => r.key === "b")?.amount.minorUnits).toBe(0);
    expect(sum(result)).toBe(total.minorUnits);
  });

  it("returns a single item's full weight as the full total", () => {
    const total = Money.fromMajorUnits(42.5, "USD");
    const result = splitByRatio(total, [{ key: "only", weight: 5 }]);
    expect(result).toHaveLength(1);
    expect(result[0]?.amount.equals(total)).toBe(true);
  });

  it("returns an empty array for an empty weights list", () => {
    const total = Money.fromMajorUnits(10, "USD");
    expect(splitByRatio(total, [])).toEqual([]);
  });

  it("throws when every weight is zero", () => {
    const total = Money.fromMajorUnits(10, "USD");
    expect(() =>
      splitByRatio(total, [
        { key: "a", weight: 0 },
        { key: "b", weight: 0 },
      ]),
    ).toThrow(/positive weight/);
  });

  it("throws on a negative weight", () => {
    const total = Money.fromMajorUnits(10, "USD");
    expect(() => splitByRatio(total, [{ key: "a", weight: -1 }])).toThrow(/>= 0/);
  });

  it("handles a large number of unequal weights without losing minor units", () => {
    const total = Money.fromMajorUnits(999.99, "USD");
    const weights = Array.from({ length: 17 }, (_, i) => ({ key: i, weight: i + 1 }));
    const result = splitByRatio(total, weights);
    expect(sum(result)).toBe(total.minorUnits);
  });
});
