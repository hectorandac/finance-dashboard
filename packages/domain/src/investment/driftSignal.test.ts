import { describe, expect, it } from "vitest";
import { computeDriftSignal, trailingAverage } from "./driftSignal.js";

describe("computeDriftSignal", () => {
  it("is on-track when performance meets or exceeds the benchmark", () => {
    expect(computeDriftSignal(12, 10)).toBe("on-track");
    expect(computeDriftSignal(10, 10)).toBe("on-track");
  });

  it("is on-track within a small tolerance below benchmark", () => {
    expect(computeDriftSignal(8.5, 10)).toBe("on-track");
  });

  it("is drifting when moderately below benchmark", () => {
    expect(computeDriftSignal(6, 10)).toBe("drifting");
  });

  it("is significant-drift when far below benchmark", () => {
    // A "risky" pick averaging just 4% against a 10% target
    expect(computeDriftSignal(4, 10)).toBe("significant-drift");
  });
});

describe("trailingAverage", () => {
  it("averages the trailing window", () => {
    expect(trailingAverage([10, 20, 30], 3)).toBeCloseTo(20);
  });

  it("uses only the last N entries", () => {
    expect(trailingAverage([100, 10, 20, 30], 3)).toBeCloseTo(20);
  });

  it("returns null for no entries", () => {
    expect(trailingAverage([])).toBeNull();
  });
});
