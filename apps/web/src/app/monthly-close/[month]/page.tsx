"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ShareBar, type ShareBarSegment } from "@/components/domain/ShareBar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { NavBar } from "@/components/ui/NavBar";
import { editMonthlyClose, getMonthlyClose, recomputeMonthlyCloseAllocation } from "@/lib/apiClient";
import { formatMoney, formatNumber } from "@/lib/format";
import { useAuthGuard } from "@/lib/useAuthGuard";

// How far "income minus categorized spend" is allowed to drift from the
// recorded totalSaved before it's worth flagging — category entries are
// itemized by hand and won't always add up to the penny, so small drift is
// expected and not a real problem. Roughly equivalent tolerances per
// currency (~$40 / 50,000 KRW / 2,200 DOP), falling back to the KRW figure
// for anything else since that's this app's primary currency in practice.
const DEFAULT_RECONCILE_TOLERANCE = 50000;
const RECONCILE_TOLERANCE: Record<string, number> = {
  KRW: DEFAULT_RECONCILE_TOLERANCE,
  USD: 40,
  DOP: 2200,
};
function reconcileTolerance(currency: string): number {
  return RECONCILE_TOLERANCE[currency] ?? DEFAULT_RECONCILE_TOLERANCE;
}

export default function MonthlyCloseDetailPage() {
  const { isReady } = useAuthGuard();
  const params = useParams<{ month: string }>();
  const month = params.month;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["monthlyClose", month],
    queryFn: () => getMonthlyClose(month),
    enabled: isReady,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [totalIncome, setTotalIncome] = useState("");
  const [totalSaved, setTotalSaved] = useState("");
  const [amountsByCategory, setAmountsByCategory] = useState<Record<string, string>>({});

  useEffect(() => {
    if (data) {
      setTotalIncome(String(data.monthlyClose.totalIncome.amount));
      setTotalSaved(String(data.monthlyClose.totalSaved.amount));
      setAmountsByCategory(
        Object.fromEntries(data.monthlyClose.categoryEntries.map((e) => [e.categoryId, String(e.amount.amount)])),
      );
    }
  }, [data]);

  const editMutation = useMutation({
    mutationFn: () => {
      const close = data!.monthlyClose;
      const currency = close.totalSaved.currency;
      return editMonthlyClose(month, {
        totalIncome: { amount: Number(totalIncome), currency },
        totalSaved: { amount: Number(totalSaved), currency },
        categoryEntries: close.categoryEntries.map((e) => ({
          categoryId: e.categoryId,
          amount: { amount: Number(amountsByCategory[e.categoryId] ?? e.amount.amount), currency },
        })),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["monthlyClose", month] });
      void queryClient.invalidateQueries({ queryKey: ["monthlyCloses"] });
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
      setIsEditing(false);
    },
  });

  const recomputeMutation = useMutation({
    mutationFn: () => recomputeMonthlyCloseAllocation(month),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["monthlyClose", month] });
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
    },
  });

  if (!isReady || isLoading) {
    return null;
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-bg">
        <NavBar />
        <div className="mx-auto max-w-3xl px-6 py-8">
          <p className="text-sm text-text-muted">No closed month found for {month}.</p>
        </div>
      </main>
    );
  }

  const close = data.monthlyClose;
  const currency = close.totalSaved.currency;
  const isDeficit = close.totalSaved.amount <= 0;
  const allocatedTotal = close.fundAllocations.reduce((sum, a) => sum + a.allocatedAmount.amount, 0);
  const investedAmount = close.investmentContribution?.amount ?? 0;
  const leftover = close.totalSaved.amount - allocatedTotal - investedAmount;

  // Category entries are itemized by hand and can miss something even when
  // income/saved were entered carefully — this compares what the category
  // breakdown implies you saved (income minus everything actually
  // categorized) against what you recorded, so a real gap is visible without
  // treating normal rounding/estimation drift as a problem.
  const categorizedTotal = close.categoryEntries.reduce((sum, e) => sum + e.amount.amount, 0);
  const estimatedSaved = close.totalIncome.amount - categorizedTotal;
  const reconcileDeviation = close.totalSaved.amount - estimatedSaved;
  const reconcileFlagged = Math.abs(reconcileDeviation) > reconcileTolerance(currency);

  const fundTotals = new Map<string, { name: string; amount: number }>();
  for (const line of close.fundAllocations) {
    const existing = fundTotals.get(line.fundId);
    if (existing) {
      existing.amount += line.allocatedAmount.amount;
    } else {
      fundTotals.set(line.fundId, { name: line.fundNameAtClose, amount: line.allocatedAmount.amount });
    }
  }
  const fundTotalsSorted = [...fundTotals.entries()]
    .map(([fundId, v]) => ({ fundId, ...v }))
    .sort((a, b) => b.amount - a.amount);

  const fundSegments: ShareBarSegment[] = fundTotalsSorted.map((fund, i) => ({
    key: fund.fundId,
    label: fund.name,
    amount: fund.amount,
    formattedAmount: formatMoney({ amount: fund.amount, currency }),
    sharePercent: close.totalSaved.amount > 0 ? (fund.amount / close.totalSaved.amount) * 100 : 0,
    rank: i,
  }));
  if (!isDeficit && leftover > 0) {
    fundSegments.push({
      key: "unallocated",
      label: "Unallocated",
      amount: leftover,
      formattedAmount: formatMoney({ amount: leftover, currency }),
      sharePercent: close.totalSaved.amount > 0 ? (leftover / close.totalSaved.amount) * 100 : 0,
      rank: fundTotalsSorted.length,
      pending: true,
    });
  }

  const maxCategoryAmount = Math.max(...close.categoryEntries.map((e) => e.amount.amount), 1);
  const categoryNameById = new Map(close.categoryEntries.map((e) => [e.categoryId, e.categoryNameAtClose]));

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-text">{close.month}</h1>
          <Button variant="secondary" onClick={() => setIsEditing((v) => !v)}>
            {isEditing ? "Cancel" : "Correct this month"}
          </Button>
        </div>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-text">Totals</h2>
          {isEditing ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm text-text">
                Total income
                <input
                  type="number"
                  step="0.01"
                  value={totalIncome}
                  onChange={(e) => setTotalIncome(e.target.value)}
                  className="rounded-md border border-border bg-surface px-3 py-2"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-text">
                Total saved
                <input
                  type="number"
                  step="0.01"
                  value={totalSaved}
                  onChange={(e) => setTotalSaved(e.target.value)}
                  className="rounded-md border border-border bg-surface px-3 py-2"
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-text-muted">Income</p>
                <p className="text-xl font-semibold text-text">{formatMoney(close.totalIncome)}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">Expenses</p>
                <p className="text-xl font-semibold text-text">{formatMoney(close.totalExpense)}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">Saved</p>
                <p className={`text-xl font-semibold ${isDeficit ? "text-danger" : "text-text"}`}>
                  {formatMoney(close.totalSaved)}
                </p>
              </div>
            </div>
          )}
          {!isEditing && reconcileFlagged ? (
            <p className="mt-3 text-xs text-danger">
              Category totals don&apos;t quite add up: income minus everything categorized implies{" "}
              {formatMoney({ amount: estimatedSaved, currency })} saved, but {formatMoney(close.totalSaved)} was
              recorded — a difference of {formatMoney({ amount: Math.abs(reconcileDeviation), currency })}. Some
              spending may be missing from the category breakdown.
            </p>
          ) : null}
          {isDeficit ? (
            <p className="mt-3 text-xs text-danger">
              Running a deficit of {formatMoney({ amount: Math.abs(close.totalSaved.amount), currency: close.totalSaved.currency })} this month — spending exceeded savings, so no funds were allocated.
            </p>
          ) : null}
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-text">Categories (as recorded at close)</h2>
          {(isEditing ? close.categoryEntries : [...close.categoryEntries].sort((a, b) => b.amount.amount - a.amount.amount)).map(
            (entry) => (
              <div key={entry.categoryId} className="flex flex-col gap-1 border-b border-border py-2 last:border-b-0">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text">{entry.categoryNameAtClose}</span>
                  {isEditing ? (
                    <input
                      type="number"
                      step="0.01"
                      value={amountsByCategory[entry.categoryId] ?? ""}
                      onChange={(e) =>
                        setAmountsByCategory((prev) => ({ ...prev, [entry.categoryId]: e.target.value }))
                      }
                      className="w-32 rounded-md border border-border bg-surface px-2 py-1"
                    />
                  ) : (
                    <span className="text-text-muted">{formatMoney(entry.amount)}</span>
                  )}
                </div>
                {!isEditing ? (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(entry.amount.amount / maxCategoryAmount) * 100}%`,
                        backgroundColor: "color-mix(in srgb, var(--color-text) 55%, var(--color-surface))",
                      }}
                    />
                  </div>
                ) : null}
              </div>
            ),
          )}
        </Card>

        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text">Fund allocations</h2>
            <Button
              variant="secondary"
              onClick={() => recomputeMutation.mutate()}
              disabled={recomputeMutation.isPending}
            >
              Recompute with current links
            </Button>
          </div>
          <p className="mb-3 text-xs text-text-muted">
            Uses the fund links as they were when this month was closed. If you&apos;ve since added or
            changed a fund and want this month to reflect it, recompute — it&apos;s logged in the edit
            history below.
          </p>
          {close.fundAllocations.length === 0 ? (
            <p className="text-sm text-text-muted">
              {isDeficit
                ? "No funds allocated — nothing was saved this month."
                : "No funds were linked when this month was closed."}
            </p>
          ) : (
            <>
              <ShareBar segments={fundSegments} ariaLabel={`How ${formatMoney(close.totalSaved)} saved was split`} />
              <details className="mt-4">
                <summary className="cursor-pointer text-xs text-text-muted">By category</summary>
                <div className="mt-2">
                  {close.fundAllocations.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between border-b border-border py-2 text-sm last:border-b-0"
                    >
                      <span className="text-text">
                        {line.fundNameAtClose}{" "}
                        <span className="text-text-muted">— {categoryNameById.get(line.categoryId) ?? "Unknown category"}</span>
                      </span>
                      <span className="text-text-muted">
                        {formatMoney(line.allocatedAmount)} ({formatNumber(line.sharePercent, { maximumFractionDigits: 1 })}%)
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            </>
          )}
        </Card>

        {isEditing ? (
          <Button onClick={() => editMutation.mutate()} disabled={editMutation.isPending} className="w-fit">
            Save correction
          </Button>
        ) : null}

        {close.editHistory.length > 0 ? (
          <p className="text-xs text-text-muted">
            Corrected {close.editHistory.length} time{close.editHistory.length === 1 ? "" : "s"} since close.
          </p>
        ) : null}
      </div>
    </main>
  );
}
