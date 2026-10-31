"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import { CategoryFundGraph } from "@/components/graph/CategoryFundGraph";
import { ShareBar, type ShareBarSegment } from "@/components/domain/ShareBar";
import { createFund, deleteFund, listFunds, updateFund } from "@/lib/apiClient";
import { formatMoney } from "@/lib/format";
import type { FundDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

/**
 * How each currency's total is actually split across funds. Balances are
 * native per-currency (a fund can hold KRW and USD at once, e.g.), so this
 * groups by currency rather than attempting a single converted total — no FX
 * endpoint exists for funds today, and showing "≈USD" numbers next to money
 * nobody actually deposited would misrepresent what's really in each fund.
 */
function buildFundBreakdowns(funds: FundDto[]): { currency: string; segments: ShareBarSegment[] }[] {
  const byCurrency = new Map<string, { fund: FundDto; amount: number }[]>();
  for (const fund of funds) {
    for (const balance of fund.balances ?? []) {
      if (balance.amount <= 0) continue;
      const list = byCurrency.get(balance.currency) ?? [];
      list.push({ fund, amount: balance.amount });
      byCurrency.set(balance.currency, list);
    }
  }

  return [...byCurrency.entries()]
    .sort(
      (a, b) =>
        b[1].reduce((sum, x) => sum + x.amount, 0) - a[1].reduce((sum, x) => sum + x.amount, 0),
    )
    .map(([currency, entries]) => {
      const sorted = [...entries].sort((a, b) => b.amount - a.amount);
      const total = sorted.reduce((sum, x) => sum + x.amount, 0);
      const segments: ShareBarSegment[] = sorted.map((entry, i) => ({
        key: entry.fund.id,
        label: entry.fund.name,
        amount: entry.amount,
        formattedAmount: formatMoney({ amount: entry.amount, currency }),
        sharePercent: total > 0 ? (entry.amount / total) * 100 : 0,
        rank: i,
      }));
      return { currency, segments };
    });
}

function FundsBreakdown({ funds }: { funds: FundDto[] }) {
  const breakdowns = buildFundBreakdowns(funds);

  return (
    <Card>
      <h2 className="mb-1 text-sm font-semibold text-text">Funds breakdown</h2>
      <p className="mb-4 text-xs text-text-muted">
        How each currency's balance splits across your funds.
      </p>
      {breakdowns.length === 0 ? (
        <p className="text-sm text-text-muted">No fund balances yet — close a month to allocate savings.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {breakdowns.map(({ currency, segments }) => (
            <div key={currency}>
              <p className="mb-2 text-xs font-medium uppercase text-text-muted">{currency}</p>
              <ShareBar segments={segments} ariaLabel={`Fund breakdown in ${currency}`} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function AddFundForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<{ name: string }>();

  const mutation = useMutation({
    mutationFn: (values: { name: string }) => createFund({ name: values.name }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
      reset({ name: "" });
    },
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Add fund</h2>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="flex items-end gap-3"
      >
        <Input label="Name" id="fund-name" {...register("name", { required: true })} />
        <Button type="submit" disabled={formState.isSubmitting}>
          Add fund
        </Button>
      </form>
    </Card>
  );
}

function FundRow({ fund }: { fund: FundDto }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(fund.name);
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: () => updateFund(fund.id, { name }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
      setIsEditing(false);
      setError(null);
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Update failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteFund(fund.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["funds"] });
      void queryClient.invalidateQueries({ queryKey: ["categoryFundLinks"] });
      setError(null);
    },
    onError: (err) => setError(err instanceof Error ? err.message : "Delete failed"),
  });

  const balances = fund.balances ?? [];

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <div>
        {isEditing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-border px-2 py-1 text-sm text-text"
          />
        ) : (
          <span className="text-sm font-medium text-text">{fund.name}</span>
        )}
        {balances.length > 0 ? (
          <p className="text-xs text-text-muted">
            {balances.map((b) => formatMoney(b)).join(" · ")}
          </p>
        ) : null}
        {error ? <p className="text-xs text-danger">{error}</p> : null}
      </div>
      <div className="flex gap-2">
        {isEditing ? (
          <Button variant="secondary" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
            Save
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

function FundList({ funds }: { funds: FundDto[] }) {
  return (
    <Card>
      <h2 className="mb-2 text-sm font-semibold text-text">Funds</h2>
      {funds.length === 0 ? (
        <p className="text-sm text-text-muted">No funds yet — add one above.</p>
      ) : (
        funds.map((fund) => <FundRow key={fund.id} fund={fund} />)
      )}
    </Card>
  );
}

export default function FundsPage() {
  const { isReady } = useAuthGuard();
  const fundsQuery = useQuery({ queryKey: ["funds"], queryFn: listFunds });

  if (!isReady) {
    return null;
  }

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Funds</h1>
        <FundsBreakdown funds={fundsQuery.data?.funds ?? []} />
        <AddFundForm />
        <FundList funds={fundsQuery.data?.funds ?? []} />
        <Card>
          <h2 className="mb-1 text-sm font-semibold text-text">Category → fund links</h2>
          <p className="mb-4 text-xs text-text-muted">
            Drag from a category to a fund to link them; edit the percent right on the
            connector. A category can feed several funds — the connected percentages
            can never add up to more than 100%. Drag on empty space to box-select
            multiple nodes and move them together; layout is saved automatically.
          </p>
          <CategoryFundGraph />
        </Card>
      </div>
    </main>
  );
}
