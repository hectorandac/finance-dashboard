/**
 * Part-to-whole visual: a single horizontal stacked bar plus a direct-labeled
 * legend, for "here's how a total amount split up" (fund allocations, a
 * category breakdown, etc). Segments are colored on a sequential grayscale
 * ramp built from the theme's own --color-text/--color-surface tokens (via
 * color-mix) rather than fixed hex grays, so it inverts correctly in dark
 * mode instead of going invisible against a near-black surface — matching
 * this app's grayscale-only design system rather than introducing a new hue.
 * Rank 0 (largest share) is most prominent; a `pending` segment (e.g.
 * "Unallocated") renders as a light dashed outline instead of a fill, so it
 * reads as "not committed yet" rather than just another chunk.
 */
export interface ShareBarSegment {
  key: string;
  label: string;
  amount: number;
  formattedAmount: string;
  sharePercent: number;
  /** 0 = most prominent (darkest); higher ranks step lighter. */
  rank: number;
  pending?: boolean;
}

const RAMP_MIX_PERCENTS = [90, 65, 45, 28, 14];

function fillColor(rank: number): string {
  const mix = RAMP_MIX_PERCENTS[Math.min(rank, RAMP_MIX_PERCENTS.length - 1)];
  return `color-mix(in srgb, var(--color-text) ${mix}%, var(--color-surface))`;
}

export function ShareBar({ segments, ariaLabel }: { segments: ShareBarSegment[]; ariaLabel: string }) {
  const total = segments.reduce((sum, s) => sum + s.amount, 0);
  if (total <= 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-7 w-full overflow-hidden rounded-md bg-surface-muted" style={{ gap: 2 }} role="img" aria-label={ariaLabel}>
        {segments.map((segment) => (
          <div
            key={segment.key}
            title={`${segment.label}: ${segment.formattedAmount} (${segment.sharePercent.toFixed(1)}%)`}
            style={{
              width: `${(segment.amount / total) * 100}%`,
              backgroundColor: segment.pending ? "transparent" : fillColor(segment.rank),
              border: segment.pending ? "1.5px dashed var(--color-border-strong)" : "none",
            }}
            className="h-full"
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {segments.map((segment) => (
          <div key={segment.key} className="flex items-center gap-1.5 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={
                segment.pending
                  ? { border: "1.5px dashed var(--color-border-strong)" }
                  : { backgroundColor: fillColor(segment.rank) }
              }
            />
            <span className="text-text">{segment.label}</span>
            <span className="text-text-muted">
              {segment.formattedAmount} ({segment.sharePercent.toFixed(1)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
