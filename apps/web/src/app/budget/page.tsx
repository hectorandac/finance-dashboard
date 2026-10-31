"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { NavBar } from "@/components/ui/NavBar";
import { getBudgetInsight, listCategories } from "@/lib/apiClient";
import { formatNumber } from "@/lib/format";
import type { BudgetInsightDto, CategoryDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

function MonthBar({
  month,
  amount,
  currency,
  maxValue,
  targetPercent,
  overBudget,
}: {
  month: string;
  amount: number;
  currency: string;
  maxValue: number;
  targetPercent: number | null;
  overBudget: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-16 shrink-0 text-xs text-text-muted">{month}</span>
      <div className="relative h-3 flex-1 rounded-sm bg-surface-muted">
        <div
          className={`h-full rounded-sm ${overBudget ? "bg-danger" : "bg-[var(--gray-700)]"}`}
          style={{ width: `${Math.min(100, (amount / maxValue) * 100)}%` }}
        />
        {targetPercent !== null ? (
          <div
            className="absolute top-0 h-full w-px bg-border-strong"
            style={{ left: `${Math.min(100, targetPercent)}%` }}
          />
        ) : null}
      </div>
      <span className="w-32 shrink-0 text-right text-xs text-text-muted">
        {formatNumber(amount, { maximumFractionDigits: 0 })} {currency}
        {overBudget ? " · over" : ""}
      </span>
    </div>
  );
}

function CategoryBudgetRow({ category, data }: { category: CategoryDto; data: BudgetInsightDto }) {
  const [expanded, setExpanded] = useState(false);

  const target = data.monthlyBudgetTarget?.amount ?? null;
  const latest = data.history.at(-1) ?? null;
  const maxValue = Math.max(target ?? 0, ...data.history.map((h) => h.amount), 1);
  const targetPercent = target !== null ? (target / maxValue) * 100 : null;
  const overPercent = latest && target ? ((latest.amount - target) / target) * 100 : null;

  return (
    <div className="border-b border-border py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2">
          {category.color ? (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-border-strong"
              style={{ backgroundColor: category.color }}
            />
          ) : null}
          <span className="text-sm font-medium text-text">{category.name}</span>
        </div>
        <div className="flex items-center gap-3">
          {latest ? (
            <span className={`text-xs ${latest.overBudget ? "text-danger" : "text-text-muted"}`}>
              {formatNumber(latest.amount, { maximumFractionDigits: 0 })} {latest.currency}
              {target !== null ? ` / ${formatNumber(target, { maximumFractionDigits: 0 })} target` : ""}
              {overPercent !== null ? ` (${overPercent > 0 ? "+" : ""}${overPercent.toFixed(0)}%)` : ""}
            </span>
          ) : (
            <span className="text-xs text-text-muted">no months recorded</span>
          )}
          <span className="text-xs text-text-muted">{expanded ? "▾" : "▸"}</span>
        </div>
      </button>

      {latest ? (
        <div className="relative mt-2 h-2 rounded-sm bg-surface-muted">
          <div
            className={`h-full rounded-sm ${latest.overBudget ? "bg-danger" : "bg-[var(--gray-700)]"}`}
            style={{ width: `${Math.min(100, (latest.amount / maxValue) * 100)}%` }}
          />
          {targetPercent !== null ? (
            <div
              className="absolute top-0 h-full w-px bg-border-strong"
              style={{ left: `${Math.min(100, targetPercent)}%` }}
            />
          ) : null}
        </div>
      ) : null}

      {expanded && data.history.length > 0 ? (
        <div className="mt-3 flex flex-col gap-2 pl-1">
          {data.history.map((h) => (
            <MonthBar
              key={h.month}
              month={h.month}
              amount={h.amount}
              currency={h.currency}
              maxValue={maxValue}
              targetPercent={targetPercent}
              overBudget={h.overBudget}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function BudgetPage() {
  const { isReady } = useAuthGuard();
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: listCategories, enabled: isReady });

  const categoriesWithTarget = (categoriesQuery.data?.categories ?? []).filter(
    (c) => c.monthlyBudgetTarget !== null,
  );

  const insightQueries = useQueries({
    queries: categoriesWithTarget.map((category) => ({
      queryKey: ["budgetInsight", category.id],
      queryFn: () => getBudgetInsight(category.id),
      enabled: isReady,
    })),
  });

  if (!isReady) {
    return null;
  }

  const rows = categoriesWithTarget
    .map((category, i) => ({ category, data: insightQueries[i]?.data }))
    .filter((r): r is { category: CategoryDto; data: BudgetInsightDto } => r.data !== undefined)
    .sort((a, b) => {
      const overA = a.data.history.at(-1)?.overBudget ? 1 : 0;
      const overB = b.data.history.at(-1)?.overBudget ? 1 : 0;
      if (overA !== overB) return overB - overA;
      const targetA = a.data.monthlyBudgetTarget?.amount ?? 0;
      const targetB = b.data.monthlyBudgetTarget?.amount ?? 0;
      const latestA = a.data.history.at(-1)?.amount ?? 0;
      const latestB = b.data.history.at(-1)?.amount ?? 0;
      const overPercentA = targetA > 0 ? (latestA - targetA) / targetA : -1;
      const overPercentB = targetB > 0 ? (latestB - targetB) / targetB : -1;
      return overPercentB - overPercentA;
    });

  const isLoading = categoriesQuery.isLoading || insightQueries.some((q) => q.isLoading);

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Budget insights</h1>
        <p className="text-xs text-text-muted">
          Informational only — set a monthly budget target on a category to see how actual spend
          compares. Categories running over budget are listed first; click one to see its full
          month-by-month history. This never changes recorded figures.
        </p>
        <Card>
          {isLoading ? (
            <p className="text-sm text-text-muted">Loading…</p>
          ) : categoriesWithTarget.length === 0 ? (
            <p className="text-sm text-text-muted">
              No categories have a monthly budget target yet — set one from the Categories page.
            </p>
          ) : (
            rows.map(({ category, data }) => (
              <CategoryBudgetRow key={category.id} category={category} data={data} />
            ))
          )}
        </Card>
      </div>
    </main>
  );
}
