"use client";

import { listCurrencies } from "@finance/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import { Select } from "@/components/ui/Select";
import {
  createAtRiskCapital,
  deleteAtRiskCapital,
  listAtRiskCapital,
  updateAtRiskCapital,
} from "@/lib/apiClient";
import { formatMoney } from "@/lib/format";
import type { AtRiskCapitalEntryDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const CURRENCIES = listCurrencies();

const STATUS_LABEL: Record<AtRiskCapitalEntryDto["status"], string> = {
  outstanding: "Outstanding",
  returned: "Returned",
  "written-off": "Written off",
};

interface FormValues {
  description: string;
  amount: string;
  currency: string;
  dateLent: string;
  counterparty: string;
}

function AddEntryForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: { currency: "USD" },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      createAtRiskCapital({
        description: values.description,
        principal: { amount: Number(values.amount), currency: values.currency },
        dateLent: values.dateLent,
        ...(values.counterparty && { counterparty: values.counterparty }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["atRiskCapital"] });
      reset({ description: "", amount: "", currency: "USD", dateLent: "", counterparty: "" });
    },
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Add at-risk capital</h2>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <Input label="Description" {...register("description", { required: true })} className="sm:col-span-3" />
        <Input label="Amount" type="number" step="0.01" {...register("amount", { required: true })} />
        <Select label="Currency" {...register("currency")}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </Select>
        <Input label="Date" type="date" {...register("dateLent", { required: true })} />
        <Input label="Counterparty (optional)" {...register("counterparty")} className="sm:col-span-3" />
        <Button type="submit" disabled={formState.isSubmitting} className="w-fit sm:col-span-3">
          Add entry
        </Button>
      </form>
    </Card>
  );
}

function EntryRow({ entry }: { entry: AtRiskCapitalEntryDto }) {
  const queryClient = useQueryClient();

  const statusMutation = useMutation({
    mutationFn: (status: AtRiskCapitalEntryDto["status"]) => updateAtRiskCapital(entry.id, { status }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["atRiskCapital"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAtRiskCapital(entry.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["atRiskCapital"] }),
  });

  return (
    <div className="flex items-center justify-between gap-4 border-b border-dashed border-border py-3 last:border-b-0">
      <div>
        <p className="text-sm font-medium text-text">{entry.description}</p>
        <p className="text-xs text-text-muted">
          {formatMoney(entry.principal)}
          {entry.counterparty ? ` · ${entry.counterparty}` : ""} · lent{" "}
          {new Date(entry.dateLent).toLocaleDateString()}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <select
          value={entry.status}
          onChange={(e) => statusMutation.mutate(e.target.value as AtRiskCapitalEntryDto["status"])}
          className="rounded-sm border border-border bg-surface-muted px-2 py-1 text-xs text-text-muted"
        >
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button variant="secondary" onClick={() => deleteMutation.mutate()}>
          Delete
        </Button>
      </div>
    </div>
  );
}

function EntryList() {
  const { data, isLoading } = useQuery({ queryKey: ["atRiskCapital"], queryFn: listAtRiskCapital });

  return (
    <Card className="border-dashed">
      <h2 className="mb-1 text-sm font-semibold text-text">At-risk capital</h2>
      <p className="mb-3 text-xs text-text-muted">
        Illiquid, unpredictable money — not part of any fund or investment tier, and not counted as
        available. Shown separately on purpose.
      </p>
      {isLoading ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : data?.entries.length === 0 ? (
        <p className="text-sm text-text-muted">Nothing tracked here yet.</p>
      ) : (
        data?.entries.map((entry) => <EntryRow key={entry.id} entry={entry} />)
      )}
    </Card>
  );
}

export default function AtRiskCapitalPage() {
  const { isReady } = useAuthGuard();

  if (!isReady) {
    return null;
  }

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">At-Risk Capital</h1>
        <AddEntryForm />
        <EntryList />
      </div>
    </main>
  );
}
