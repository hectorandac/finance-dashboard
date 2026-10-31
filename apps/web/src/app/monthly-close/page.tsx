"use client";

import { listCurrencies } from "@finance/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import { Select } from "@/components/ui/Select";
import {
  createMonthlyClose,
  getLocalExpenseSync,
  listCategories,
  listMonthlyCloses,
  previewMonthlyClose,
} from "@/lib/apiClient";
import { formatMoney, formatNumber } from "@/lib/format";
import type { AllocationPreviewDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const CURRENCIES = listCurrencies();

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function CloseMonthForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: listCategories });

  const [month, setMonth] = useState(currentMonth());
  const [currency, setCurrency] = useState("USD");
  const [currencyTouched, setCurrencyTouched] = useState(false);
  const [totalIncome, setTotalIncome] = useState("");
  const [totalSaved, setTotalSaved] = useState("");
  const [investmentContribution, setInvestmentContribution] = useState("");
  const [amountsByCategory, setAmountsByCategory] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<AllocationPreviewDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const localSyncQuery = useQuery({
    queryKey: ["localExpenseSync", month],
    queryFn: () => getLocalExpenseSync(month).catch(() => ({ draft: null })),
  });

  // Default the close's currency to whatever the phone-synced totals are
  // mostly in, rather than always starting on USD — otherwise every Apply
  // button starts out disabled on a currency mismatch for anyone who
  // primarily tracks in a non-USD currency, which looks like sync silently
  // not working. Never overrides a currency the user picked themselves.
  useEffect(() => {
    if (currencyTouched) return;
    const entries = localSyncQuery.data?.draft?.categoryEntries;
    if (!entries || entries.length === 0) return;
    const counts: Record<string, number> = {};
    for (const entry of entries) {
      counts[entry.amount.currency] = (counts[entry.amount.currency] ?? 0) + 1;
    }
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (dominant) setCurrency(dominant);
  }, [localSyncQuery.data, currencyTouched]);

  const categoryEntries = useMemo(() => {
    return Object.entries(amountsByCategory)
      .filter(([, amount]) => amount !== "" && Number(amount) > 0)
      .map(([categoryId, amount]) => ({ categoryId, amount: { amount: Number(amount), currency } }));
  }, [amountsByCategory, currency]);

  const buildPayload = () => ({
    month,
    totalIncome: { amount: Number(totalIncome || 0), currency },
    totalSaved: { amount: Number(totalSaved || 0), currency },
    ...(investmentContribution !== ""
      ? { investmentContribution: { amount: Number(investmentContribution), currency } }
      : {}),
    categoryEntries,
  });

  const previewMutation = useMutation({
    mutationFn: () => previewMonthlyClose(buildPayload()),
    onSuccess: (data) => {
      setPreview(data);
      setError(null);
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Preview failed"),
  });

  const closeMutation = useMutation({
    mutationFn: () => createMonthlyClose(buildPayload()),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["monthlyCloses"] });
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
      router.push(`/monthly-close/${data.monthlyClose.month}`);
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Close failed"),
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Close a month</h2>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input
            label="Month"
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setCurrencyTouched(false); // re-derive the dominant currency for the newly-selected month
            }}
          />
          <Select
            label="Currency"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value);
              setCurrencyTouched(true);
            }}
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </Select>
          <Input
            label="Total income"
            type="number"
            step="0.01"
            value={totalIncome}
            onChange={(e) => setTotalIncome(e.target.value)}
          />
          <Input
            label="Total saved"
            type="number"
            step="0.01"
            value={totalSaved}
            onChange={(e) => setTotalSaved(e.target.value)}
          />
          <Input
            label="Investment contribution"
            type="number"
            step="0.01"
            placeholder="optional"
            value={investmentContribution}
            onChange={(e) => setInvestmentContribution(e.target.value)}
          />
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase text-text-muted">Expenses by category</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {categoriesQuery.data?.categories.map((category) => {
              const syncedEntry = localSyncQuery.data?.draft?.categoryEntries.find(
                (e) => e.categoryId === category.id,
              );

              return (
                <div key={category.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-32 shrink-0 text-sm text-text">{category.name}</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={amountsByCategory[category.id] ?? ""}
                      onChange={(e) =>
                        setAmountsByCategory((prev) => ({ ...prev, [category.id]: e.target.value }))
                      }
                      className="w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-text"
                    />
                  </div>
                  {syncedEntry ? (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="secondary"
                        className="shrink-0 whitespace-nowrap px-2 py-1 text-xs"
                        disabled={syncedEntry.amount.currency !== currency}
                        title={
                          syncedEntry.amount.currency !== currency
                            ? `Tracked in ${syncedEntry.amount.currency} on phone — this close is in ${currency}`
                            : undefined
                        }
                        onClick={() =>
                          setAmountsByCategory((prev) => ({
                            ...prev,
                            [category.id]: String(syncedEntry.amount.amount),
                          }))
                        }
                      >
                        Apply {formatMoney(syncedEntry.amount)} (phone)
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        {preview ? (
          <div className="rounded-md border border-border bg-surface-muted p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase text-text-muted">Preview allocation</h3>
            {Number(totalSaved || 0) <= 0 ? (
              <p className="text-sm text-danger">
                Total saved is {Number(totalSaved || 0) < 0 ? "negative" : "zero"} — no funds would be
                allocated this month.
              </p>
            ) : preview.fundAllocations.length === 0 ? (
              <p className="text-sm text-text-muted">No categories are linked to a fund yet.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {preview.fundAllocations.map((line, i) => (
                  <li key={i} className="text-sm text-text">
                    {line.fundNameAtClose}: {formatMoney(line.allocatedAmount)} (
                    {formatNumber(line.sharePercent, { maximumFractionDigits: 1 })}% of savings)
                  </li>
                ))}
              </ul>
            )}
            {preview.investmentAllocations.length > 0 ? (
              <>
                <h3 className="mb-2 mt-3 text-xs font-semibold uppercase text-text-muted">
                  Investment split
                </h3>
                <ul className="flex flex-col gap-1">
                  {preview.investmentAllocations.map((line, i) => (
                    <li key={i} className="text-sm text-text">
                      {line.tierNameAtClose}: {formatMoney(line.allocatedAmount)}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {Number(totalSaved || 0) > 0
              ? (() => {
                  const allocated =
                    preview.fundAllocations.reduce((sum, a) => sum + a.allocatedAmount.amount, 0) +
                    preview.investmentAllocations.reduce((sum, a) => sum + a.allocatedAmount.amount, 0);
                  const leftover = Number(totalSaved) - allocated;
                  return leftover > 0 ? (
                    <p className="mt-3 border-t border-border pt-3 text-sm text-text">
                      Unallocated: {formatMoney({ amount: leftover, currency })} — available to invest
                    </p>
                  ) : null;
                })()
              : null}
          </div>
        ) : null}

        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => previewMutation.mutate()} disabled={previewMutation.isPending}>
            Preview allocation
          </Button>
          <Button onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
            Close month
          </Button>
        </div>
      </div>
    </Card>
  );
}

function PastMonthsList() {
  const { data, isLoading } = useQuery({ queryKey: ["monthlyCloses"], queryFn: listMonthlyCloses });

  return (
    <Card>
      <h2 className="mb-2 text-sm font-semibold text-text">Past months</h2>
      {isLoading ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : data?.monthlyCloses.length === 0 ? (
        <p className="text-sm text-text-muted">No months closed yet.</p>
      ) : (
        <div>
          {data?.monthlyCloses.map((close) => (
            <Link
              key={close.month}
              href={`/monthly-close/${close.month}`}
              className="flex items-center justify-between border-b border-border py-3 text-sm last:border-b-0 hover:bg-surface-muted"
            >
              <span className="font-medium text-text">{close.month}</span>
              <span className="text-text-muted">
                income {formatMoney(close.totalIncome)} · saved {formatMoney(close.totalSaved)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function MonthlyClosePage() {
  const { isReady } = useAuthGuard();

  if (!isReady) {
    return null;
  }

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Monthly close</h1>
        <CloseMonthForm />
        <PastMonthsList />
      </div>
    </main>
  );
}
