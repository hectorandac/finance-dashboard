"use client";

import { listCurrencies } from "@finance/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import { Select } from "@/components/ui/Select";
import { ShareBar, type ShareBarSegment } from "@/components/domain/ShareBar";
import { createHolding, deleteHolding, getPortfolioSummary } from "@/lib/apiClient";
import { formatMoney, formatNumber } from "@/lib/format";
import type { PortfolioHoldingSummaryDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const CURRENCIES = listCurrencies();
const MARKETS = ["US", "KR", "JP", "HK"];

/**
 * How the portfolio's cost basis splits across individual holdings, per
 * currency — same grouped-by-currency approach as the Funds page breakdown:
 * there's no FX endpoint for portfolio data, so a fabricated "≈USD" total
 * would misrepresent what's actually held. Uses cost basis rather than live
 * market value so the chart still means something before any quote exists.
 */
function buildHoldingBreakdowns(
  rows: PortfolioHoldingSummaryDto[],
): { currency: string; segments: ShareBarSegment[] }[] {
  const byCurrency = new Map<string, PortfolioHoldingSummaryDto[]>();
  for (const row of rows) {
    const currency = row.costBasis.currency;
    byCurrency.set(currency, [...(byCurrency.get(currency) ?? []), row]);
  }

  return [...byCurrency.entries()]
    .sort(
      (a, b) =>
        b[1].reduce((sum, r) => sum + r.costBasis.amount, 0) -
        a[1].reduce((sum, r) => sum + r.costBasis.amount, 0),
    )
    .map(([currency, entries]) => {
      const sorted = [...entries].sort((a, b) => b.costBasis.amount - a.costBasis.amount);
      const total = sorted.reduce((sum, r) => sum + r.costBasis.amount, 0);
      const segments: ShareBarSegment[] = sorted.map((row, i) => ({
        key: row.holding.id,
        label: row.holding.name ?? row.holding.symbol,
        amount: row.costBasis.amount,
        formattedAmount: formatMoney(row.costBasis),
        sharePercent: total > 0 ? (row.costBasis.amount / total) * 100 : 0,
        rank: i,
      }));
      return { currency, segments };
    });
}

function AddHoldingForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<{
    symbol: string;
    market: string;
    assetType: "stock" | "etf";
    name: string;
    quantity: number;
    costBasisAmount: number;
    costBasisCurrency: string;
  }>({ defaultValues: { market: "US", assetType: "stock", costBasisCurrency: "USD" } });

  const mutation = useMutation({
    mutationFn: (values: {
      symbol: string;
      market: string;
      assetType: "stock" | "etf";
      name: string;
      quantity: number;
      costBasisAmount: number;
      costBasisCurrency: string;
    }) =>
      createHolding({
        symbol: values.symbol,
        market: values.market,
        assetType: values.assetType,
        ...(values.name ? { name: values.name } : {}),
        quantity: Number(values.quantity),
        costBasis: { amount: Number(values.costBasisAmount), currency: values.costBasisCurrency },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["portfolioSummary"] });
      reset({ symbol: "", market: "US", assetType: "stock", name: "", costBasisCurrency: "USD" });
    },
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Add holding</h2>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <Input label="Symbol" placeholder="AAPL" {...register("symbol", { required: true })} />
        <Select label="Market" {...register("market", { required: true })}>
          {MARKETS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
        <Select label="Type" {...register("assetType", { required: true })}>
          <option value="stock">Stock</option>
          <option value="etf">ETF</option>
        </Select>
        <Input label="Name (optional)" placeholder="Apple Inc." {...register("name")} />
        <Input label="Quantity" type="number" step="any" {...register("quantity", { required: true })} />
        <Input
          label="Total cost"
          type="number"
          step="0.01"
          {...register("costBasisAmount", { required: true })}
        />
        <Select label="Currency" {...register("costBasisCurrency", { required: true })}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </Select>
        <div className="flex items-end">
          <Button type="submit" disabled={formState.isSubmitting} className="w-full">
            Add
          </Button>
        </div>
      </form>
    </Card>
  );
}

function HoldingsBreakdown({ rows }: { rows: PortfolioHoldingSummaryDto[] }) {
  const breakdowns = buildHoldingBreakdowns(rows);
  if (breakdowns.length === 0) return null;

  return (
    <Card>
      <h2 className="mb-1 text-sm font-semibold text-text">Portfolio breakdown</h2>
      <p className="mb-4 text-xs text-text-muted">How each currency's cost basis splits across holdings.</p>
      <div className="flex flex-col gap-5">
        {breakdowns.map(({ currency, segments }) => (
          <div key={currency}>
            <p className="mb-2 text-xs font-medium uppercase text-text-muted">{currency}</p>
            <ShareBar segments={segments} ariaLabel={`Portfolio breakdown in ${currency}`} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function HoldingRow({ row }: { row: PortfolioHoldingSummaryDto }) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: () => deleteHolding(row.holding.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["portfolioSummary"] }),
  });

  const gainPercent = row.unrealizedGainPercent;
  const gainSign = gainPercent !== null && gainPercent > 0 ? "+" : "";

  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text">{row.holding.symbol}</span>
          <span className="text-xs text-text-muted">
            {row.holding.market} · {row.holding.assetType.toUpperCase()}
          </span>
        </div>
        {row.holding.name ? <p className="text-xs text-text-muted">{row.holding.name}</p> : null}
        <p className="text-xs text-text-muted">
          {formatNumber(row.holding.quantity, { maximumFractionDigits: 4 })} sh · cost {formatMoney(row.costBasis)}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          {row.quote ? (
            <>
              <p className="text-sm text-text">
                {formatNumber(row.quote.price, { maximumFractionDigits: 2 })} {row.quote.currency}
                {row.quote.stale ? <span className="ml-1 text-text-muted">(stale)</span> : null}
              </p>
              {row.marketValue ? (
                <p className="text-xs text-text-muted">{formatMoney(row.marketValue)}</p>
              ) : (
                <p className="text-xs text-text-muted">cost basis in a different currency</p>
              )}
              {gainPercent !== null ? (
                <p className={`text-xs ${gainPercent < 0 ? "text-danger" : "text-text"}`}>
                  {gainSign}
                  {formatNumber(gainPercent, { maximumFractionDigits: 1 })}%
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-xs text-text-muted">Waiting for a price…</p>
          )}
        </div>
        <Button variant="secondary" onClick={() => deleteMutation.mutate()}>
          Delete
        </Button>
      </div>
    </div>
  );
}

export default function PortfolioPage() {
  const { isReady } = useAuthGuard();
  const summaryQuery = useQuery({
    queryKey: ["portfolioSummary"],
    queryFn: getPortfolioSummary,
    refetchInterval: 60_000, // the server polls its own quote cache on its own schedule — this just keeps the page from going stale for long
  });

  if (!isReady) {
    return null;
  }

  const rows = summaryQuery.data?.holdings ?? [];

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Portfolio</h1>
        <p className="text-sm text-text-muted">
          Stocks and ETFs across US and Asian markets, priced by the server on its own schedule — not tied to
          when this page happens to be open.
        </p>
        <AddHoldingForm />
        <HoldingsBreakdown rows={rows} />
        <Card>
          <h2 className="mb-2 text-sm font-semibold text-text">Holdings</h2>
          {summaryQuery.isLoading ? (
            <p className="text-sm text-text-muted">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-text-muted">No holdings yet — add one above.</p>
          ) : (
            rows.map((row) => <HoldingRow key={row.holding.id} row={row} />)
          )}
        </Card>
      </div>
    </main>
  );
}
