"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NavBar } from "@/components/ui/NavBar";
import {
  createAsset,
  createInvestmentTier,
  deleteAsset,
  deleteInvestmentTier,
  getInvestmentDashboard,
  listAssets,
  listInvestmentTiers,
  recordPerformanceEntry,
} from "@/lib/apiClient";
import type { AssetDashboardEntryDto, AssetDto, InvestmentTierDto } from "@/lib/types";
import { useAuthGuard } from "@/lib/useAuthGuard";

const DRIFT_LABEL: Record<string, string> = {
  "on-track": "On track",
  drifting: "Drifting",
  "significant-drift": "Significant drift",
};

function AddTierForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<{
    name: string;
    targetAllocationPercent: number;
    benchmarkPercent: number;
  }>();

  const mutation = useMutation({
    mutationFn: (values: { name: string; targetAllocationPercent: number; benchmarkPercent: number }) =>
      createInvestmentTier({
        name: values.name,
        targetAllocationPercent: Number(values.targetAllocationPercent),
        benchmarkPercent: Number(values.benchmarkPercent),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["investmentTiers"] });
      reset();
    },
  });

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-text">Add tier</h2>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
      >
        <Input label="Name" {...register("name", { required: true })} />
        <Input label="Target allocation %" type="number" step="1" {...register("targetAllocationPercent")} />
        <Input label="Benchmark %" type="number" step="0.1" {...register("benchmarkPercent")} />
        <Button type="submit" disabled={formState.isSubmitting}>
          Add tier
        </Button>
      </form>
    </Card>
  );
}

function AddAssetForm({ tierId }: { tierId: string }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<{ name: string; links: string }>();

  const mutation = useMutation({
    mutationFn: (values: { name: string; links: string }) =>
      createAsset({
        tierId,
        name: values.name,
        externalLinks: values.links
          .split(",")
          .map((l) => l.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
      reset();
    },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="flex flex-wrap items-end gap-2"
    >
      <Input label="Asset name" {...register("name", { required: true })} />
      <Input label="Links (comma separated)" {...register("links")} />
      <Button type="submit" variant="secondary" disabled={formState.isSubmitting}>
        Add asset
      </Button>
    </form>
  );
}

function PerformanceEntryForm({ assetId }: { assetId: string }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState } = useForm<{ month: string; performancePercent: number }>();

  const mutation = useMutation({
    mutationFn: (values: { month: string; performancePercent: number }) =>
      recordPerformanceEntry(assetId, { month: values.month, performancePercent: Number(values.performancePercent) }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["investmentDashboard"] });
      reset();
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="flex items-end gap-2">
      <input
        type="month"
        {...register("month", { required: true })}
        className="rounded-md border border-border bg-surface px-2 py-1 text-sm text-text"
      />
      <input
        type="number"
        step="0.1"
        placeholder="% return"
        {...register("performancePercent", { required: true })}
        className="w-24 rounded-md border border-border bg-surface px-2 py-1 text-sm text-text"
      />
      <Button type="submit" variant="secondary" disabled={formState.isSubmitting}>
        Log
      </Button>
    </form>
  );
}

function AssetRow({ asset, dashboardEntry }: { asset: AssetDto; dashboardEntry?: AssetDashboardEntryDto }) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: () => deleteAsset(asset.id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["assets"] }),
  });

  return (
    <div className="flex flex-col gap-2 border-b border-border py-3 last:border-b-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text">{asset.name}</span>
          {dashboardEntry?.driftSignal ? (
            <span className="rounded-sm border border-border-strong px-2 py-0.5 text-xs text-text-muted">
              {DRIFT_LABEL[dashboardEntry.driftSignal]}
              {dashboardEntry.trailingAveragePercent !== null
                ? ` (${dashboardEntry.trailingAveragePercent.toFixed(1)}% vs ${dashboardEntry.benchmarkPercent}% target)`
                : ""}
            </span>
          ) : null}
        </div>
        <Button variant="secondary" onClick={() => deleteMutation.mutate()}>
          Delete
        </Button>
      </div>
      <PerformanceEntryForm assetId={asset.id} />
    </div>
  );
}

function TierCard({ tier, assets, dashboard }: { tier: InvestmentTierDto; assets: AssetDto[]; dashboard: AssetDashboardEntryDto[] }) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: () => deleteInvestmentTier(tier.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["investmentTiers"] });
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
    },
  });

  const tierAssets = assets.filter((a) => a.tierId === tier.id);
  const dashboardByAsset = new Map(dashboard.map((d) => [d.assetId, d]));

  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text">{tier.name}</h2>
          <p className="text-xs text-text-muted">
            target {tier.targetAllocationPercent}% · benchmark {tier.benchmarkPercent}%
          </p>
        </div>
        <Button variant="secondary" onClick={() => deleteMutation.mutate()}>
          Delete tier
        </Button>
      </div>
      {tierAssets.length === 0 ? (
        <p className="text-sm text-text-muted">No assets in this tier yet.</p>
      ) : (
        tierAssets.map((asset) => (
          <AssetRow key={asset.id} asset={asset} dashboardEntry={dashboardByAsset.get(asset.id)} />
        ))
      )}
      <div className="mt-3">
        <AddAssetForm tierId={tier.id} />
      </div>
    </Card>
  );
}

export default function InvestmentsPage() {
  const { isReady } = useAuthGuard();
  const tiersQuery = useQuery({ queryKey: ["investmentTiers"], queryFn: listInvestmentTiers });
  const assetsQuery = useQuery({ queryKey: ["assets"], queryFn: listAssets });
  const dashboardQuery = useQuery({ queryKey: ["investmentDashboard"], queryFn: getInvestmentDashboard });

  if (!isReady) {
    return null;
  }

  return (
    <main className="min-h-screen bg-bg">
      <NavBar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        <h1 className="text-lg font-semibold text-text">Investments</h1>
        <AddTierForm />
        {tiersQuery.data?.tiers.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            assets={assetsQuery.data?.assets ?? []}
            dashboard={dashboardQuery.data?.assets ?? []}
          />
        ))}
      </div>
    </main>
  );
}
