import {
  computeFundAllocations,
  computeInvestmentAllocations,
  moneyFromInput,
  moneyToOutput,
  type CategoryEntrySnapshot,
  type CategoryFundLinkSnapshot,
  type CreateMonthlyCloseRequest,
  type FundAllocationSnapshot,
  type InvestmentAllocationSnapshot,
  type Money,
  type MonthlyClose,
  type QuickAddExpenseRequest,
  type UpdateMonthlyCloseRequest,
} from "@finance/domain";
import type { CategoryRepository } from "../repositories/categoryRepository.js";
import type { CategoryFundLinkRepository } from "../repositories/categoryFundLinkRepository.js";
import type { FundRepository } from "../repositories/fundRepository.js";
import type { InvestmentTierRepository } from "../repositories/investmentTierRepository.js";
import type { MonthlyCloseRepository } from "../repositories/monthlyCloseRepository.js";

export class MonthlyCloseValidationError extends Error {}
export class DuplicateMonthError extends Error {}

interface ComputedSnapshot {
  totalExpense: Money;
  categoryEntries: CategoryEntrySnapshot[];
  categoryFundLinksAtClose: CategoryFundLinkSnapshot[];
  fundAllocations: FundAllocationSnapshot[];
  investmentAllocations: InvestmentAllocationSnapshot[];
}

export class MonthlyCloseService {
  constructor(
    private readonly monthlyCloses: MonthlyCloseRepository,
    private readonly categories: CategoryRepository,
    private readonly categoryFundLinks: CategoryFundLinkRepository,
    private readonly funds: FundRepository,
    private readonly investmentTiers: InvestmentTierRepository,
  ) {}

  listForOwner(ownerId: string): Promise<MonthlyClose[]> {
    return this.monthlyCloses.listForOwner(ownerId);
  }

  getByMonth(ownerId: string, month: string): Promise<MonthlyClose | null> {
    return this.monthlyCloses.findByMonth(ownerId, month);
  }

  async preview(ownerId: string, request: CreateMonthlyCloseRequest): Promise<ComputedSnapshot> {
    return this.computeSnapshot(ownerId, request);
  }

  async create(ownerId: string, request: CreateMonthlyCloseRequest): Promise<MonthlyClose> {
    const existing = await this.monthlyCloses.findByMonth(ownerId, request.month);
    if (existing) {
      throw new DuplicateMonthError(`Month ${request.month} is already closed — use PATCH to edit it`);
    }

    const snapshot = await this.computeSnapshot(ownerId, request);
    const totalIncome = moneyFromInput(request.totalIncome);
    const totalSaved = moneyFromInput(request.totalSaved);

    return this.monthlyCloses.create({
      ownerId,
      month: request.month,
      totalIncome,
      totalExpense: snapshot.totalExpense,
      totalSaved,
      ...(request.investmentContribution !== undefined && {
        investmentContribution: moneyFromInput(request.investmentContribution),
      }),
      categoryEntries: snapshot.categoryEntries,
      categoryFundLinksAtClose: snapshot.categoryFundLinksAtClose,
      fundAllocations: snapshot.fundAllocations,
      investmentAllocations: snapshot.investmentAllocations,
    });
  }

  /**
   * The mobile quick-add flow: adds an amount to whatever a category already
   * has recorded for the month. If the month doesn't exist yet, creates it
   * with placeholder zero income/saved (filled in properly at the real
   * month-end close) and just this one entry. If it exists, delegates to
   * `edit` so quick-add gets the exact same immutability guarantees (frozen
   * category names, frozen fund-link percentages) as any other edit.
   */
  async quickAddExpense(
    ownerId: string,
    month: string,
    request: QuickAddExpenseRequest,
  ): Promise<MonthlyClose> {
    const existing = await this.monthlyCloses.findByMonth(ownerId, month);

    if (!existing) {
      return this.create(ownerId, {
        month,
        totalIncome: { amount: 0, currency: request.amount.currency },
        totalSaved: { amount: 0, currency: request.amount.currency },
        categoryEntries: [{ categoryId: request.categoryId, amount: request.amount }],
      });
    }

    const addition = moneyFromInput(request.amount);
    this.assertCurrency(addition.currency, existing.totalSaved.currency, "amount");

    const existingEntry = existing.categoryEntries.find((e) => e.categoryId === request.categoryId);
    const newTotal = existingEntry ? existingEntry.amount.add(addition) : addition;

    const categoryEntries = [
      ...existing.categoryEntries
        .filter((e) => e.categoryId !== request.categoryId)
        .map((e) => ({ categoryId: e.categoryId, amount: moneyToOutput(e.amount) })),
      { categoryId: request.categoryId, amount: moneyToOutput(newTotal) },
    ];

    const updated = await this.edit(ownerId, month, { categoryEntries });
    return updated!;
  }

  /**
   * Reconciliation edit: corrects a past month's own figures without letting
   * later category/fund/link/tier changes bleed in. Names for entries
   * already present keep their originally-frozen categoryNameAtClose; a
   * newly added entry is snapshotted at edit time (its first appearance in
   * this month). Fund allocations are always recomputed from
   * categoryFundLinksAtClose as it was frozen at the *original* close —
   * never today's live links. Investment allocations follow the same rule
   * against the month's own frozen tier percentages, unless investing
   * wasn't set up yet at the original close (nothing to freeze), in which
   * case today's live tiers are used for this first-time snapshot.
   */
  async edit(
    ownerId: string,
    month: string,
    patch: UpdateMonthlyCloseRequest,
  ): Promise<MonthlyClose | null> {
    const existing = await this.monthlyCloses.findByMonth(ownerId, month);
    if (!existing) return null;

    const currency = existing.totalSaved.currency;
    const changedFields: string[] = [];

    let totalIncome = existing.totalIncome;
    if (patch.totalIncome !== undefined) {
      totalIncome = moneyFromInput(patch.totalIncome);
      this.assertCurrency(totalIncome.currency, currency, "totalIncome");
      changedFields.push("totalIncome");
    }

    let totalSaved = existing.totalSaved;
    if (patch.totalSaved !== undefined) {
      totalSaved = moneyFromInput(patch.totalSaved);
      this.assertCurrency(totalSaved.currency, currency, "totalSaved");
      changedFields.push("totalSaved");
    }

    let categoryEntries = existing.categoryEntries;
    if (patch.categoryEntries !== undefined) {
      const existingByCategory = new Map(existing.categoryEntries.map((e) => [e.categoryId, e]));
      const newCategoryIds = patch.categoryEntries
        .map((e) => e.categoryId)
        .filter((id) => !existingByCategory.has(id));
      const newCategories =
        newCategoryIds.length > 0 ? await this.categories.findByIds(ownerId, newCategoryIds) : [];
      const newCategoryById = new Map(newCategories.map((c) => [c.id, c]));

      categoryEntries = patch.categoryEntries.map((entry): CategoryEntrySnapshot => {
        const amount = moneyFromInput(entry.amount);
        this.assertCurrency(amount.currency, currency, "categoryEntries");

        const existingEntry = existingByCategory.get(entry.categoryId);
        if (existingEntry) {
          return {
            categoryId: entry.categoryId,
            categoryNameAtClose: existingEntry.categoryNameAtClose,
            ...(existingEntry.categoryColorAtClose !== undefined && {
              categoryColorAtClose: existingEntry.categoryColorAtClose,
            }),
            amount,
          };
        }

        const category = newCategoryById.get(entry.categoryId);
        if (!category) {
          throw new MonthlyCloseValidationError(`Category ${entry.categoryId} not found for this owner`);
        }
        return {
          categoryId: category.id,
          categoryNameAtClose: category.name,
          ...(category.color !== undefined && { categoryColorAtClose: category.color }),
          amount,
        };
      });
      changedFields.push("categoryEntries");
    }

    const totalExpense = categoryEntries.reduce(
      (sum, e) => sum.add(e.amount),
      moneyFromInput({ amount: 0, currency }),
    );

    const linksForAllocation = existing.categoryFundLinksAtClose.map((link) => ({
      categoryId: link.categoryId,
      fundId: link.fundId,
      contributionPercent: link.contributionPercentAtClose,
    }));
    const fundNameByFundId = new Map(existing.categoryFundLinksAtClose.map((l) => [l.fundId, l.fundNameAtClose]));

    const allocationLines = computeFundAllocations(categoryEntries, linksForAllocation, totalSaved);
    const fundAllocations: FundAllocationSnapshot[] = allocationLines.map((line) => ({
      fundId: line.fundId,
      fundNameAtClose: fundNameByFundId.get(line.fundId) ?? "Unknown fund",
      categoryId: line.categoryId,
      sharePercent: line.sharePercent,
      allocatedAmount: line.allocatedAmount,
    }));
    if (patch.categoryEntries !== undefined || patch.totalSaved !== undefined) {
      changedFields.push("fundAllocations");
    }

    let investmentContribution = existing.investmentContribution;
    let investmentAllocations = existing.investmentAllocations;
    if (patch.investmentContribution !== undefined) {
      investmentContribution = moneyFromInput(patch.investmentContribution);
      this.assertCurrency(investmentContribution.currency, currency, "investmentContribution");
      changedFields.push("investmentContribution");

      const tiersForAllocation =
        existing.investmentAllocations.length > 0
          ? existing.investmentAllocations.map((a) => ({
              tierId: a.tierId,
              tierNameAtClose: a.tierNameAtClose,
              targetAllocationPercent: a.targetAllocationPercentAtClose,
            }))
          : (await this.investmentTiers.listForOwner(ownerId)).map((t) => ({
              tierId: t.id,
              tierNameAtClose: t.name,
              targetAllocationPercent: t.targetAllocationPercent,
            }));
      const tierNameById = new Map(tiersForAllocation.map((t) => [t.tierId, t.tierNameAtClose]));

      const investmentLines = computeInvestmentAllocations(tiersForAllocation, investmentContribution);
      investmentAllocations = investmentLines.map((line) => {
        const tier = tiersForAllocation.find((t) => t.tierId === line.tierId)!;
        return {
          tierId: line.tierId,
          tierNameAtClose: tierNameById.get(line.tierId) ?? "Unknown tier",
          targetAllocationPercentAtClose: tier.targetAllocationPercent,
          allocatedAmount: line.allocatedAmount,
        };
      });
      changedFields.push("investmentAllocations");
    }

    return this.monthlyCloses.edit(
      ownerId,
      month,
      {
        totalIncome,
        totalExpense,
        totalSaved,
        ...(investmentContribution !== undefined && { investmentContribution }),
        categoryEntries,
        fundAllocations,
        investmentAllocations,
      },
      changedFields,
    );
  }

  /**
   * Deliberate, explicit reconciliation action: re-runs this month's fund
   * split using TODAY's live category→fund links (e.g. after adding a new
   * fund) instead of the links frozen at the original close. Unlike `edit`,
   * this replaces categoryFundLinksAtClose itself — a past month's fund
   * allocation only ever changes when the user asks for exactly this, never
   * automatically just because live links changed.
   */
  async recomputeAllocation(ownerId: string, month: string): Promise<MonthlyClose | null> {
    const existing = await this.monthlyCloses.findByMonth(ownerId, month);
    if (!existing) return null;

    const categoryIds = new Set(existing.categoryEntries.map((e) => e.categoryId));
    const liveLinks = (await this.categoryFundLinks.listForOwner(ownerId)).filter((link) =>
      categoryIds.has(link.categoryId),
    );
    const fundNameById = new Map<string, string>();
    for (const fundId of new Set(liveLinks.map((l) => l.fundId))) {
      const fund = await this.funds.findById(ownerId, fundId);
      if (fund) fundNameById.set(fundId, fund.name);
    }

    const categoryFundLinksAtClose: CategoryFundLinkSnapshot[] = liveLinks.map((link) => ({
      categoryId: link.categoryId,
      fundId: link.fundId,
      fundNameAtClose: fundNameById.get(link.fundId) ?? "Unknown fund",
      contributionPercentAtClose: link.contributionPercent,
    }));

    const allocationLines = computeFundAllocations(
      existing.categoryEntries.map((e) => ({ categoryId: e.categoryId, amount: e.amount })),
      liveLinks.map((l) => ({
        categoryId: l.categoryId,
        fundId: l.fundId,
        contributionPercent: l.contributionPercent,
      })),
      existing.totalSaved,
    );
    const fundAllocations: FundAllocationSnapshot[] = allocationLines.map((line) => ({
      fundId: line.fundId,
      fundNameAtClose: fundNameById.get(line.fundId) ?? "Unknown fund",
      categoryId: line.categoryId,
      sharePercent: line.sharePercent,
      allocatedAmount: line.allocatedAmount,
    }));

    return this.monthlyCloses.edit(
      ownerId,
      month,
      { categoryFundLinksAtClose, fundAllocations },
      ["categoryFundLinksAtClose", "fundAllocations (recomputed with current links)"],
    );
  }

  private assertCurrency(actual: string, expected: string, field: string): void {
    if (actual !== expected) {
      throw new MonthlyCloseValidationError(
        `${field} currency (${actual}) must match this month's currency (${expected})`,
      );
    }
  }

  private async computeSnapshot(
    ownerId: string,
    request: CreateMonthlyCloseRequest,
  ): Promise<ComputedSnapshot> {
    const totalIncome = moneyFromInput(request.totalIncome);
    const totalSaved = moneyFromInput(request.totalSaved);
    const currency = totalIncome.currency;
    this.assertCurrency(totalSaved.currency, currency, "totalSaved");

    const categoryIds = request.categoryEntries.map((e) => e.categoryId);
    const foundCategories = await this.categories.findByIds(ownerId, categoryIds);
    const categoryById = new Map(foundCategories.map((c) => [c.id, c]));
    for (const id of categoryIds) {
      if (!categoryById.has(id)) {
        throw new MonthlyCloseValidationError(`Category ${id} not found for this owner`);
      }
    }

    const categoryEntries: CategoryEntrySnapshot[] = request.categoryEntries.map((entry) => {
      const amount = moneyFromInput(entry.amount);
      this.assertCurrency(amount.currency, currency, "categoryEntries");
      const category = categoryById.get(entry.categoryId)!;
      return {
        categoryId: category.id,
        categoryNameAtClose: category.name,
        ...(category.color !== undefined && { categoryColorAtClose: category.color }),
        amount,
      };
    });

    const totalExpense = categoryEntries.reduce(
      (sum, e) => sum.add(e.amount),
      moneyFromInput({ amount: 0, currency }),
    );

    const allLinks = await this.categoryFundLinks.listForOwner(ownerId);
    const relevantLinks = allLinks.filter((link) => categoryById.has(link.categoryId));
    const fundIds = [...new Set(relevantLinks.map((l) => l.fundId))];
    const fundNameById = new Map<string, string>();
    for (const fundId of fundIds) {
      const fund = await this.funds.findById(ownerId, fundId);
      if (fund) fundNameById.set(fundId, fund.name);
    }

    const categoryFundLinksAtClose: CategoryFundLinkSnapshot[] = relevantLinks.map((link) => ({
      categoryId: link.categoryId,
      fundId: link.fundId,
      fundNameAtClose: fundNameById.get(link.fundId) ?? "Unknown fund",
      contributionPercentAtClose: link.contributionPercent,
    }));

    const allocationLines = computeFundAllocations(
      categoryEntries,
      relevantLinks.map((l) => ({
        categoryId: l.categoryId,
        fundId: l.fundId,
        contributionPercent: l.contributionPercent,
      })),
      totalSaved,
    );
    const fundAllocations: FundAllocationSnapshot[] = allocationLines.map((line) => ({
      fundId: line.fundId,
      fundNameAtClose: fundNameById.get(line.fundId) ?? "Unknown fund",
      categoryId: line.categoryId,
      sharePercent: line.sharePercent,
      allocatedAmount: line.allocatedAmount,
    }));

    let investmentAllocations: InvestmentAllocationSnapshot[] = [];
    if (request.investmentContribution !== undefined) {
      const contribution = moneyFromInput(request.investmentContribution);
      this.assertCurrency(contribution.currency, currency, "investmentContribution");
      const tiers = await this.investmentTiers.listForOwner(ownerId);
      const investmentLines = computeInvestmentAllocations(
        tiers.map((t) => ({ tierId: t.id, targetAllocationPercent: t.targetAllocationPercent })),
        contribution,
      );
      const tierById = new Map(tiers.map((t) => [t.id, t]));
      investmentAllocations = investmentLines.map((line) => ({
        tierId: line.tierId,
        tierNameAtClose: tierById.get(line.tierId)?.name ?? "Unknown tier",
        targetAllocationPercentAtClose: tierById.get(line.tierId)?.targetAllocationPercent ?? 0,
        allocatedAmount: line.allocatedAmount,
      }));
    }

    return { totalExpense, categoryEntries, categoryFundLinksAtClose, fundAllocations, investmentAllocations };
  }
}
