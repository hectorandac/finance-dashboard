export type DriftSignal = "on-track" | "drifting" | "significant-drift";

/**
 * Compares an asset's trailing-average performance against its tier's
 * benchmark. Purely informational — no automated trading, this only
 * surfaces "this risky pick is behaving like a no-risk one" style signals
 * for the user to act on manually.
 */
export function computeDriftSignal(trailingAveragePercent: number, benchmarkPercent: number): DriftSignal {
  const delta = trailingAveragePercent - benchmarkPercent;
  if (delta >= -2) return "on-track";
  if (delta >= -5) return "drifting";
  return "significant-drift";
}

export function trailingAverage(performancePercents: number[], windowSize = 3): number | null {
  if (performancePercents.length === 0) return null;
  const window = performancePercents.slice(-windowSize);
  return window.reduce((sum, p) => sum + p, 0) / window.length;
}
