import type {
  AuthenticatedUser,
  CreateAssetRequest,
  CreateAtRiskCapitalEntryRequest,
  CreateCategoryFundLinkRequest,
  CreateCategoryRequest,
  CreateFundRequest,
  CreateHoldingRequest,
  CreateInvestmentTierRequest,
  CreateMonthlyCloseRequest,
  CreatePerformanceEntryRequest,
  LoginRequest,
  UpdateAssetRequest,
  UpdateAtRiskCapitalEntryRequest,
  UpdateCategoryFundLinkRequest,
  UpdateCategoryRequest,
  UpdateFundRequest,
  UpdateHoldingRequest,
  UpdateInvestmentTierRequest,
  UpdateMonthlyCloseRequest,
} from "@finance/domain";
import type {
  AllocationPreviewDto,
  AssetDashboardEntryDto,
  AssetDto,
  AtRiskCapitalEntryDto,
  BudgetInsightDto,
  CategoryDto,
  CategoryFundLinkDto,
  CurrencyRatesDto,
  DashboardSummaryDto,
  FundDto,
  GraphNodePositionDto,
  HoldingDto,
  InvestmentTierDto,
  LocalExpenseSyncDraftDto,
  MonthlyCloseDto,
  PerformanceEntryDto,
  PortfolioSummaryDto,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(body.error ?? res.statusText, res.status);
  }

  return res.json() as Promise<T>;
}

export function login(payload: LoginRequest): Promise<{ token: string; user: AuthenticatedUser }> {
  return apiFetch("/auth/login", { method: "POST", body: JSON.stringify(payload) });
}

export function logout(): Promise<{ success: true }> {
  return apiFetch("/auth/logout", { method: "POST" });
}

export function getMe(): Promise<{ user: AuthenticatedUser }> {
  return apiFetch("/auth/me");
}

export function listCategories(): Promise<{ categories: CategoryDto[] }> {
  return apiFetch("/categories");
}

export function createCategory(payload: CreateCategoryRequest): Promise<{ category: CategoryDto }> {
  return apiFetch("/categories", { method: "POST", body: JSON.stringify(payload) });
}

export function updateCategory(
  id: string,
  payload: UpdateCategoryRequest,
): Promise<{ category: CategoryDto }> {
  return apiFetch(`/categories/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteCategory(id: string): Promise<{ category: CategoryDto }> {
  return apiFetch(`/categories/${id}`, { method: "DELETE" });
}

export function listFunds(): Promise<{ funds: FundDto[] }> {
  return apiFetch("/funds");
}

export function createFund(payload: CreateFundRequest): Promise<{ fund: FundDto }> {
  return apiFetch("/funds", { method: "POST", body: JSON.stringify(payload) });
}

export function updateFund(id: string, payload: UpdateFundRequest): Promise<{ fund: FundDto }> {
  return apiFetch(`/funds/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteFund(id: string): Promise<{ success: true }> {
  return apiFetch(`/funds/${id}`, { method: "DELETE" });
}

export function listHoldings(): Promise<{ holdings: HoldingDto[] }> {
  return apiFetch("/holdings");
}

export function createHolding(payload: CreateHoldingRequest): Promise<{ holding: HoldingDto }> {
  return apiFetch("/holdings", { method: "POST", body: JSON.stringify(payload) });
}

export function updateHolding(id: string, payload: UpdateHoldingRequest): Promise<{ holding: HoldingDto }> {
  return apiFetch(`/holdings/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteHolding(id: string): Promise<{ success: true }> {
  return apiFetch(`/holdings/${id}`, { method: "DELETE" });
}

export function getPortfolioSummary(): Promise<PortfolioSummaryDto> {
  return apiFetch("/portfolio/summary");
}

export function listCategoryFundLinks(): Promise<{ links: CategoryFundLinkDto[] }> {
  return apiFetch("/category-fund-links");
}

export function setCategoryFundLink(
  payload: CreateCategoryFundLinkRequest,
): Promise<{ link: CategoryFundLinkDto }> {
  return apiFetch("/category-fund-links", { method: "POST", body: JSON.stringify(payload) });
}

export function updateCategoryFundLink(
  id: string,
  payload: UpdateCategoryFundLinkRequest,
): Promise<{ link: CategoryFundLinkDto }> {
  return apiFetch(`/category-fund-links/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteCategoryFundLink(id: string): Promise<{ success: true }> {
  return apiFetch(`/category-fund-links/${id}`, { method: "DELETE" });
}

export function getGraphLayout(): Promise<{ positions: GraphNodePositionDto[] }> {
  return apiFetch("/graph-layout");
}

export function saveGraphLayout(positions: GraphNodePositionDto[]): Promise<{ success: true }> {
  return apiFetch("/graph-layout", { method: "PUT", body: JSON.stringify({ positions }) });
}

export function listMonthlyCloses(): Promise<{ monthlyCloses: MonthlyCloseDto[] }> {
  return apiFetch("/monthly-closes");
}

export function getMonthlyClose(month: string): Promise<{ monthlyClose: MonthlyCloseDto }> {
  return apiFetch(`/monthly-closes/${month}`);
}

export function previewMonthlyClose(payload: CreateMonthlyCloseRequest): Promise<AllocationPreviewDto> {
  return apiFetch("/monthly-closes/preview-allocation", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createMonthlyClose(
  payload: CreateMonthlyCloseRequest,
): Promise<{ monthlyClose: MonthlyCloseDto }> {
  return apiFetch("/monthly-closes", { method: "POST", body: JSON.stringify(payload) });
}

export function editMonthlyClose(
  month: string,
  payload: UpdateMonthlyCloseRequest,
): Promise<{ monthlyClose: MonthlyCloseDto }> {
  return apiFetch(`/monthly-closes/${month}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function recomputeMonthlyCloseAllocation(month: string): Promise<{ monthlyClose: MonthlyCloseDto }> {
  return apiFetch(`/monthly-closes/${month}/recompute-allocation`, { method: "POST" });
}

export function listInvestmentTiers(): Promise<{ tiers: InvestmentTierDto[] }> {
  return apiFetch("/investment-tiers");
}

export function createInvestmentTier(
  payload: CreateInvestmentTierRequest,
): Promise<{ tier: InvestmentTierDto }> {
  return apiFetch("/investment-tiers", { method: "POST", body: JSON.stringify(payload) });
}

export function updateInvestmentTier(
  id: string,
  payload: UpdateInvestmentTierRequest,
): Promise<{ tier: InvestmentTierDto }> {
  return apiFetch(`/investment-tiers/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteInvestmentTier(id: string): Promise<{ success: true }> {
  return apiFetch(`/investment-tiers/${id}`, { method: "DELETE" });
}

export function listAssets(): Promise<{ assets: AssetDto[] }> {
  return apiFetch("/assets");
}

export function createAsset(payload: CreateAssetRequest): Promise<{ asset: AssetDto }> {
  return apiFetch("/assets", { method: "POST", body: JSON.stringify(payload) });
}

export function updateAsset(id: string, payload: UpdateAssetRequest): Promise<{ asset: AssetDto }> {
  return apiFetch(`/assets/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteAsset(id: string): Promise<{ success: true }> {
  return apiFetch(`/assets/${id}`, { method: "DELETE" });
}

export function recordPerformanceEntry(
  assetId: string,
  payload: CreatePerformanceEntryRequest,
): Promise<{ performanceEntry: PerformanceEntryDto }> {
  return apiFetch(`/assets/${assetId}/performance-entries`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getInvestmentDashboard(): Promise<{ assets: AssetDashboardEntryDto[] }> {
  return apiFetch("/investments/dashboard");
}

export function listAtRiskCapital(): Promise<{ entries: AtRiskCapitalEntryDto[] }> {
  return apiFetch("/at-risk-capital");
}

export function createAtRiskCapital(
  payload: CreateAtRiskCapitalEntryRequest,
): Promise<{ entry: AtRiskCapitalEntryDto }> {
  return apiFetch("/at-risk-capital", { method: "POST", body: JSON.stringify(payload) });
}

export function updateAtRiskCapital(
  id: string,
  payload: UpdateAtRiskCapitalEntryRequest,
): Promise<{ entry: AtRiskCapitalEntryDto }> {
  return apiFetch(`/at-risk-capital/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteAtRiskCapital(id: string): Promise<{ success: true }> {
  return apiFetch(`/at-risk-capital/${id}`, { method: "DELETE" });
}

export function getCurrencies(): Promise<{ currencies: { code: string; name: string }[]; rates: CurrencyRatesDto }> {
  return apiFetch("/currencies");
}

export function getDashboardSummary(currency = "USD"): Promise<DashboardSummaryDto> {
  return apiFetch(`/dashboard/summary?currency=${currency}`);
}

export function getBudgetInsight(categoryId: string): Promise<BudgetInsightDto> {
  return apiFetch(`/budget-insights/${categoryId}`);
}

export function getLocalExpenseSync(month: string): Promise<{ draft: LocalExpenseSyncDraftDto | null }> {
  return apiFetch(`/local-expense-sync/${month}`);
}
