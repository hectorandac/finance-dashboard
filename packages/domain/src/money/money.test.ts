import { describe, expect, it } from "vitest";
import { Money } from "./money.js";

describe("Money", () => {
  it("stores integer minor units and round-trips major units", () => {
    const m = Money.fromMajorUnits(12.34, "USD");
    expect(m.minorUnits).toBe(1234);
    expect(m.toMajorUnits()).toBeCloseTo(12.34);
  });

  it("treats KRW as a zero-decimal currency", () => {
    const m = Money.fromMajorUnits(50000, "KRW");
    expect(m.minorUnits).toBe(50000);
    expect(m.toMajorUnits()).toBe(50000);
  });

  it("adds and subtracts same-currency amounts", () => {
    const a = Money.fromMajorUnits(10, "USD");
    const b = Money.fromMajorUnits(2.5, "USD");
    expect(a.add(b).toMajorUnits()).toBeCloseTo(12.5);
    expect(a.subtract(b).toMajorUnits()).toBeCloseTo(7.5);
  });

  it("throws on cross-currency arithmetic instead of silently converting", () => {
    const usd = Money.fromMajorUnits(10, "USD");
    const krw = Money.fromMajorUnits(10, "KRW");
    expect(() => usd.add(krw)).toThrow(/different currencies/);
  });

  it("rejects unsupported currencies", () => {
    expect(() => Money.fromMajorUnits(10, "XYZ")).toThrow(/Unsupported currency/);
  });

  it("rejects non-integer minor units", () => {
    expect(() => Money.fromMinorUnits(1.5, "USD")).toThrow(/integer/);
  });

  it("compares and detects equality", () => {
    const a = Money.fromMajorUnits(5, "USD");
    const b = Money.fromMajorUnits(5, "USD");
    const c = Money.fromMajorUnits(6, "USD");
    expect(a.equals(b)).toBe(true);
    expect(a.compare(c)).toBe(-1);
    expect(c.compare(a)).toBe(1);
  });
});
