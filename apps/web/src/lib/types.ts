/**
 * Wire-format DTOs as the API actually serializes them (dates as ISO
 * strings, Money as a plain {amount, currency} pair) — distinct from the
 * domain entities in @finance/domain, which use Date/Money instances that
 * only exist server-side.
 */
export interface MoneyAmountDto {
  amount: number;
  currency: string;
}

export interface CategoryDto {
  id: string;
  ownerId: string;
  name: string;
  color: string | null;
  monthlyBudgetTarget: MoneyAmountDto | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FundDto {
  id: string;
  ownerId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  balances?: MoneyAmountDto[];
}

export interface CategoryFundLinkDto {
  id: string;
  ownerId: string;
  categoryId: string;
  fundId: string;
  contributionPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryEntrySnapshotDto {
  categoryId: string;
  categoryNameAtClose: string;
  categoryColorAtClose: string | null;
  amount: MoneyAmountDto;
}

export interface CategoryFundLinkSnapshotDto {
  categoryId: string;
  fundId: string;
  fundNameAtClose: string;
  contributionPercentAtClose: number;
}

export interface FundAllocationSnapshotDto {
  fundId: string;
  fundNameAtClose: string;
  categoryId: string;
  sharePercent: number;
  allocatedAmount: MoneyAmountDto;
}

export interface MonthlyCloseDto {
  id: string;
  ownerId: string;
  month: string;
  totalIncome: MoneyAmountDto;
  totalExpense: MoneyAmountDto;
  totalSaved: MoneyAmountDto;
  investmentContribution: MoneyAmountDto | null;
  categoryEntries: CategoryEntrySnapshotDto[];
  categoryFundLinksAtClose: CategoryFundLinkSnapshotDto[];
  fundAllocations: FundAllocationSnapshotDto[];
  investmentAllocations: InvestmentAllocationSnapshotDto[];
  createdAt: string;
  updatedAt: string;
  editHistory: { editedAt: string; changedFields: string[] }[];
}

export interface InvestmentAllocationSnapshotDto {
  tierId: string;
  tierNameAtClose: string;
  targetAllocationPercentAtClose: number;
  allocatedAmount: MoneyAmountDto;
}

export interface AllocationPreviewDto {
  totalExpense: MoneyAmountDto;
  categoryEntries: CategoryEntrySnapshotDto[];
  categoryFundLinksAtClose: CategoryFundLinkSnapshotDto[];
  fundAllocations: FundAllocationSnapshotDto[];
  investmentAllocations: InvestmentAllocationSnapshotDto[];
}

export interface InvestmentTierDto {
  id: string;
  ownerId: string;
  name: string;
  targetAllocationPercent: number;
  benchmarkPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssetDto {
  id: string;
  ownerId: string;
  tierId: string;
  name: string;
  descriptionMarkdown: string | null;
  externalLinks: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceEntryDto {
  id: string;
  assetId: string;
  month: string;
  performancePercent: number;
  note: string | null;
  createdAt: string;
}

export interface HoldingDto {
  id: string;
  ownerId: string;
  symbol: string;
  market: string;
  assetType: "stock" | "etf";
  name: string | null;
  quantity: number;
  costBasis: MoneyAmountDto;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioHoldingSummaryDto {
  holding: {
    id: string;
    symbol: string;
    market: string;
    assetType: "stock" | "etf";
    name: string | null;
    quantity: number;
  };
  quote: { price: number; currency: string; changePercent: number | null; asOf: string; stale: boolean } | null;
  costBasis: MoneyAmountDto;
  marketValue: MoneyAmountDto | null;
  unrealizedGain: MoneyAmountDto | null;
  unrealizedGainPercent: number | null;
}

export interface PortfolioSummaryDto {
  holdings: PortfolioHoldingSummaryDto[];
  totals: { currency: string; costBasis: number; marketValue: number }[];
}

export interface AtRiskCapitalEntryDto {
  id: string;
  ownerId: string;
  description: string;
  principal: MoneyAmountDto;
  dateLent: string;
  counterparty: string | null;
  status: "outstanding" | "returned" | "written-off";
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetInsightDto {
  categoryId: string;
  categoryName: string;
  monthlyBudgetTarget: MoneyAmountDto | null;
  history: { month: string; amount: number; currency: string; overBudget: boolean }[];
}

export interface GraphNodePositionDto {
  nodeKey: string;
  x: number;
  y: number;
}

export interface CurrencyRatesDto {
  base: string;
  rates: Record<string, number>;
  fetchedAt: string;
}

export interface DashboardSummaryDto {
  referenceCurrency: string;
  fundsTotal: MoneyAmountDto;
  investmentsTotal: MoneyAmountDto;
  atRiskTotal: MoneyAmountDto;
  breakdown: { currency: string; funds: number; investments: number; atRisk: number }[];
}

export interface AssetDashboardEntryDto {
  assetId: string;
  assetName: string;
  tierId: string;
  tierName: string;
  benchmarkPercent: number;
  trailingAveragePercent: number | null;
  driftSignal: "on-track" | "drifting" | "significant-drift" | null;
}

export interface LocalExpenseSyncCategoryEntryDto {
  categoryId: string;
  amount: MoneyAmountDto;
}

export interface LocalExpenseSyncDraftDto {
  id: string;
  ownerId: string;
  month: string;
  categoryEntries: LocalExpenseSyncCategoryEntryDto[];
  syncedAt: string;
}
