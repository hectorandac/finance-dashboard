import { describe, expect, it } from "vitest";
import { Money } from "../money/money.js";
import type { Holding } from "./holding.js";
import { averageCostPerShare, holdingValue } from "./portfolioMath.js";
import type { Quote } from "./quote.js";

function holding(overrides: Partial<Holding> = {}): Holding {
  return {
    id: "h1",
    ownerId: "owner-1",
    symbol: "AAPL",
    market: "US",
    assetType: "stock",
    quantity: 10,
    costBasis: Money.fromMajorUnits(1000, "USD"), // $100/share avg
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function quote(overrides: Partial<Quote> = {}): Quote {
  return {
    symbol: "AAPL",
    market: "US",
    price: 150,
    currency: "USD",
    asOf: new Date(),
    ...overrides,
  };
}

describe("averageCostPerShare", () => {
  it("divides total cost by quantity", () => {
    expect(averageCostPerShare(holding())).toBe(100);
  });
});

describe("holdingValue", () => {
  it("computes market value and gain when the quote's currency matches cost basis", () => {
    const result = holdingValue(holding(), quote());
    expect(result.marketValue?.toMajorUnits()).toBe(1500);
    expect(result.unrealizedGain?.toMajorUnits()).toBe(500);
    expect(result.unrealizedGainPercent).toBe(50);
  });

  it("computes a loss when the price dropped below cost", () => {
    const result = holdingValue(holding(), quote({ price: 80 }));
    expect(result.marketValue?.toMajorUnits()).toBe(800);
    expect(result.unrealizedGain?.toMajorUnits()).toBe(-200);
    expect(result.unrealizedGainPercent).toBe(-20);
  });

  it("returns nulls when there's no cached quote yet", () => {
    const result = holdingValue(holding(), null);
    expect(result.marketValue).toBeNull();
    expect(result.unrealizedGain).toBeNull();
    expect(result.unrealizedGainPercent).toBeNull();
  });

  it("returns a market value but no gain when the quote currency doesn't match cost basis", () => {
    const result = holdingValue(holding({ costBasis: Money.fromMajorUnits(1_000_000, "KRW") }), quote());
    expect(result.marketValue?.toMajorUnits()).toBe(1500);
    expect(result.unrealizedGain).toBeNull();
    expect(result.unrealizedGainPercent).toBeNull();
  });

  it("treats an unregistered quote currency as no quote at all", () => {
    const result = holdingValue(holding(), quote({ currency: "JPY" }));
    expect(result.marketValue).toBeNull();
    expect(result.unrealizedGain).toBeNull();
  });
});
