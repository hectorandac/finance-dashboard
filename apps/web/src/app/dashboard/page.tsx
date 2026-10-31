"use client";

import { listCurrencies } from "@finance/domain";
import { useQueries } from "@tanstack/react-query";
import { NavBar } from "@/components/ui/NavBar";
import { Card } from "@/components/ui/Card";
import { getDashboardSummary } from "@/lib/apiClient";
import { formatNumber } from "@/lib/format";
import type { DashboardSummaryDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const MAIN_CURRENCY = "USD";
const CURRENCIES = listCurrencies().map((c) => c.code);

function formatAmount(amount: number): string {
  return formatNumber(amount, { maximumFractionDigits: 0 });
}

/** Native, unconverted holdings — what's actually sitting in each currency's funds/investments/at-risk. */
function CurrencyBreakdown({ breakdown }: { breakdown: { currency: string; funds: number; investments: number; atRisk: number }[] }) {
  if (breakdown.length === 0) {
    return <p className="text-sm text-text-muted">No funds or investments recorded yet.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {breakdown.map((row) => (
        <div key={row.currency} className="rounded-md border border-border p-4">
          <p className="text-xs font-medium uppercase text-text-muted">{row.currency}</p>
          <p className="mt-1 text-2xl font-semibold text-text">
            {formatAmount(row.funds + row.investments)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            funds {formatAmount(row.funds)} · investments {formatAmount(row.investments)}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Part-to-whole share of total wealth across funds / investments / at-risk, in the reference currency. */
function AllocationBar({
  fundsTotal,
  investmentsTotal,
  atRiskTotal,
  referenceCurrency,
}: {
  fundsTotal: number;
  investmentsTotal: number;
  atRiskTotal: number;
  referenceCurrency: string;
}) {
  const total = fundsTotal + investmentsTotal + atRiskTotal;
  if (total <= 0) {
    return <p className="text-sm text-text-muted">Nothing to show yet.</p>;
  }

  const segments = [
    { label: "Funds", value: fundsTotal, shade: "bg-[var(--gray-900)]" },
    { label: "Investments", value: investmentsTotal, shade: "bg-[var(--gray-500)]" },
    { label: "At-risk", value: atRiskTotal, shade: "bg-[var(--gray-300)]" },
  ].filter((s) => s.value > 0);

  return (
    <div>
      <div className="flex h-6 gap-0.5 overflow-hidden rounded-sm">
        {segments.map((s) => (
          <div
            key={s.label}
            className={`${s.shade} h-full`}
            style={{ width: `${(s.value / total) * 100}%` }}
            title={`${s.label}: ${formatAmount(s.value)} ${referenceCurrency}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-xs text-text-muted">
            <span className={`h-2.5 w-2.5 rounded-full ${s.shade}`} />
            {s.label}: {formatAmount(s.value)} {referenceCurrency} ({((s.value / total) * 100).toFixed(0)}%)
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isReady } = useAuthGuard();

  // One dashboard-summary fetch per supported currency: each returns the same
  // underlying holdings converted into that currency's terms, plus an
  // identical (currency-independent) native breakdown. Fetching all of them
  // is what lets the page show "the whole net worth, translated into each
  // currency" without a separate conversion endpoint.
  const summaryQueries = useQueries({
    queries: CURRENCIES.map((currency) => ({
      queryKey: ["dashboardSummary", currency],
      queryFn: () => getDashboardSummary(currency),
      enabled: isReady,
    })),
  });

  if (!isReady) {
    return null;
  }

  const summaryByCurrency = new Map<string, DashboardSummaryDto>();
  summaryQueries.forEach((q, i) => {
    if (q.data) summaryByCurrency.set(CURRENCIES[i]!, q.data);
  });
  const isLoading = summaryQueries.some((q) => q.isLoading);
  const mainSummary = summaryByCurrency.get(MAIN_CURRENCY);
  const mainTotal = mainSummary
    ? mainSummary.fundsTotal.amount + mainSummary.investmentsTotal.amount + mainSummary.atRiskTotal.amount
    : 0;
  const otherCurrencies = CURRENCIES.filter((c) => c !== MAIN_CURRENCY);

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Dashboard</h1>
        <Card>
          <p className="text-sm text-text-muted">
            Signed in as <span className="font-medium text-text">{user?.username}</span>.
          </p>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-text">Net worth</h2>
          {isLoading ? (
            <p className="text-sm text-text-muted">Loading…</p>
          ) : (
            <>
              <p className="text-4xl font-semibold text-text">
                {formatAmount(mainTotal)} <span className="text-lg text-text-muted">{MAIN_CURRENCY}</span>
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Funds + investments + at-risk capital, converted to {MAIN_CURRENCY}.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {otherCurrencies.map((currency) => {
                  const s = summaryByCurrency.get(currency);
                  const total = s ? s.fundsTotal.amount + s.investmentsTotal.amount + s.atRiskTotal.amount : 0;
                  return (
                    <div key={currency} className="rounded-md border border-border p-3">
                      <p className="text-xs font-medium uppercase text-text-muted">≈ in {currency}</p>
                      <p className="mt-1 text-lg font-semibold text-text">{formatAmount(total)}</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        <Card>
          <h2 className="mb-1 text-sm font-semibold text-text">Holdings by currency</h2>
          <p className="mb-3 text-xs text-text-muted">
            What's actually held in each currency, unconverted — the figures above are this same
            money translated into one currency for comparison, not additional funds.
          </p>
          {isLoading ? (
            <p className="text-sm text-text-muted">Loading…</p>
          ) : (
            <CurrencyBreakdown breakdown={mainSummary?.breakdown ?? []} />
          )}
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-text">
            Allocation (converted to {mainSummary?.referenceCurrency ?? MAIN_CURRENCY})
          </h2>
          {isLoading ? (
            <p className="text-sm text-text-muted">Loading…</p>
          ) : (
            <AllocationBar
              fundsTotal={mainSummary?.fundsTotal.amount ?? 0}
              investmentsTotal={mainSummary?.investmentsTotal.amount ?? 0}
              atRiskTotal={mainSummary?.atRiskTotal.amount ?? 0}
              referenceCurrency={mainSummary?.referenceCurrency ?? MAIN_CURRENCY}
            />
          )}
        </Card>
      </div>
    </main>
  );
}
