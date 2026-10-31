"use client";

import { CreateCategorySchema, listCurrencies, type CreateCategoryRequest } from "@finance/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import { Select } from "@/components/ui/Select";
import { createCategory, deleteCategory, listCategories, updateCategory } from "@/lib/apiClient";
import { formatMoney, formatNumber } from "@/lib/format";
import type { CategoryDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const CURRENCIES = listCurrencies();

// Fallback shades for categories without a chosen color, alternating dark/light
// so slices next to each other in the ring stay visually distinct.
const RING_FALLBACK_COLORS = [
  "var(--gray-900)",
  "var(--gray-400)",
  "var(--gray-700)",
  "var(--gray-300)",
  "var(--gray-600)",
  "var(--gray-500)",
];

function CurrencyAllocationRing({ currency, categories }: { currency: string; categories: CategoryDto[] }) {
  const total = categories.reduce((sum, c) => sum + (c.monthlyBudgetTarget?.amount ?? 0), 0);
  const sorted = [...categories].sort(
    (a, b) => (b.monthlyBudgetTarget?.amount ?? 0) - (a.monthlyBudgetTarget?.amount ?? 0),
  );

  let cursor = 0;
  const slices = sorted.map((category, i) => {
    const amount = category.monthlyBudgetTarget?.amount ?? 0;
    const percent = total > 0 ? (amount / total) * 100 : 0;
    const color = category.color ?? RING_FALLBACK_COLORS[i % RING_FALLBACK_COLORS.length];
    const start = cursor;
    cursor += percent;
    return { category, amount, percent, color, start, end: cursor };
  });
  const gradient = `conic-gradient(${slices.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(", ")})`;

  return (
    <div className="flex items-center gap-4">
      <div
        className="relative h-28 w-28 shrink-0 rounded-full"
        style={{ background: total > 0 ? gradient : "var(--color-border)" }}
      >
        <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-surface text-center">
          <span className="text-base font-semibold text-text">
            {formatNumber(total, { maximumFractionDigits: 0 })}
          </span>
          <span className="text-[10px] text-text-muted">{currency}/mo</span>
        </div>
      </div>
      <ul className="flex flex-1 flex-col gap-1">
        {slices.map((s) => (
          <li key={s.category.id} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-border-strong"
              style={{ backgroundColor: s.color }}
            />
            <span className="flex-1 truncate text-text">{s.category.name}</span>
            <span className="text-text-muted">{formatNumber(s.percent, { maximumFractionDigits: 0 })}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Informational only — sums each category's monthly budget target, grouped by currency. */
function CategoryAllocationSummary({ categories }: { categories: CategoryDto[] }) {
  const withTarget = categories.filter((c) => c.monthlyBudgetTarget !== null);
  if (withTarget.length === 0) {
    return null;
  }

  const byCurrency = new Map<string, CategoryDto[]>();
  for (const category of withTarget) {
    const currency = category.monthlyBudgetTarget!.currency;
    const list = byCurrency.get(currency) ?? [];
    list.push(category);
    byCurrency.set(currency, list);
  }

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Category allocation</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {[...byCurrency.entries()].map(([currency, cats]) => (
          <CurrencyAllocationRing key={currency} currency={currency} categories={cats} />
        ))}
      </div>
    </Card>
  );
}

interface CategoryFormValues {
  name: string;
  color?: string;
  budgetAmount?: string;
  budgetCurrency?: string;
}

function toCreateRequest(values: CategoryFormValues): CreateCategoryRequest {
  const hasBudget = values.budgetAmount !== undefined && values.budgetAmount !== "";
  return {
    name: values.name,
    ...(values.color && { color: values.color }),
    ...(hasBudget && {
      monthlyBudgetTarget: {
        amount: Number(values.budgetAmount),
        currency: values.budgetCurrency ?? "USD",
      },
    }),
  };
}

function AddCategoryForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<CategoryFormValues>({
    defaultValues: { budgetCurrency: "USD" },
  });

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) => {
      const request = toCreateRequest(values);
      const parsed = CreateCategorySchema.parse(request);
      return createCategory(parsed);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      reset({ name: "", color: "", budgetAmount: "", budgetCurrency: "USD" });
    },
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Add category</h2>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
      >
        <Input label="Name" id="name" {...register("name", { required: true })} />
        <Input label="Color" id="color" type="color" {...register("color")} />
        <Input label="Monthly budget target" id="budgetAmount" type="number" step="0.01" {...register("budgetAmount")} />
        <Select label="Currency" id="budgetCurrency" {...register("budgetCurrency")}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </Select>
        <Button type="submit" disabled={formState.isSubmitting} className="sm:col-span-4 sm:w-fit">
          Add category
        </Button>
      </form>
    </Card>
  );
}

function CategoryRow({ category }: { category: CategoryDto }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color ?? "#000000");
  const [budgetAmount, setBudgetAmount] = useState(
    category.monthlyBudgetTarget ? String(category.monthlyBudgetTarget.amount) : "",
  );
  const [budgetCurrency, setBudgetCurrency] = useState(category.monthlyBudgetTarget?.currency ?? "USD");

  const updateMutation = useMutation({
    mutationFn: () =>
      updateCategory(category.id, {
        name,
        color,
        monthlyBudgetTarget:
          budgetAmount === "" ? null : { amount: Number(budgetAmount), currency: budgetCurrency },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setIsEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCategory(category.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <div className="flex items-center gap-3">
        {isEditing ? (
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-6 w-6 rounded-full border border-border-strong bg-transparent p-0"
          />
        ) : category.color ? (
          <span
            className="h-3 w-3 rounded-full border border-border-strong"
            style={{ backgroundColor: category.color }}
          />
        ) : null}
        {isEditing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-border px-2 py-1 text-sm text-text"
          />
        ) : (
          <span className="text-sm font-medium text-text">{category.name}</span>
        )}
        {isEditing ? (
          <span className="flex items-center gap-1">
            <input
              type="number"
              step="0.01"
              placeholder="budget"
              value={budgetAmount}
              onChange={(e) => setBudgetAmount(e.target.value)}
              className="w-24 rounded-sm border border-border px-2 py-1 text-xs text-text"
            />
            <select
              value={budgetCurrency}
              onChange={(e) => setBudgetCurrency(e.target.value)}
              className="rounded-sm border border-border px-1 py-1 text-xs text-text"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </span>
        ) : category.monthlyBudgetTarget ? (
          <span className="text-xs text-text-muted">
            budget: {formatMoney(category.monthlyBudgetTarget)}
          </span>
        ) : null}
      </div>
      <div className="flex gap-2">
        {isEditing ? (
          <Button variant="secondary" onClick={() => updateMutation.mutate()}>
            Save
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
        )}
        <Button variant="secondary" onClick={() => deleteMutation.mutate()}>
          Delete
        </Button>
      </div>
    </div>
  );
}

function CategoryList() {
  const { data, isLoading } = useQuery({ queryKey: ["categories"], queryFn: listCategories });

  return (
    <Card>
      <h2 className="mb-2 text-sm font-semibold text-text">Categories</h2>
      {isLoading ? (
        <p className="text-sm text-text-muted">Loading…</p>
      ) : (
        <div>
          {data?.categories.map((category) => (
            <CategoryRow key={category.id} category={category} />
          ))}
        </div>
      )}
    </Card>
  );
}

export default function CategoriesPage() {
  const { isReady } = useAuthGuard();
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: listCategories, enabled: isReady });

  if (!isReady) {
    return null;
  }

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Categories</h1>
        <AddCategoryForm />
        <CategoryAllocationSummary categories={categoriesQuery.data?.categories ?? []} />
        <CategoryList />
      </div>
    </main>
  );
}
