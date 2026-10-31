import { Money, moneyToOutput, type MoneyAmountInput } from "@finance/domain";
import type { AtRiskCapitalRepository } from "../repositories/atRiskCapitalRepository.js";
import type { MonthlyCloseRepository } from "../repositories/monthlyCloseRepository.js";
import type { FxService } from "./fxService.js";

export interface DashboardSummary {
  referenceCurrency: string;
  fundsTotal: MoneyAmountInput;
  investmentsTotal: MoneyAmountInput;
  atRiskTotal: MoneyAmountInput;
  breakdown: { currency: string; funds: number; investments: number; atRisk: number }[];
}

type CurrencySum = { minorUnits: number; currency: string }[];

export class DashboardSummaryService {
  constructor(
    private readonly monthlyCloses: MonthlyCloseRepository,
    private readonly atRiskCapital: AtRiskCapitalRepository,
    private readonly fx: FxService,
  ) {}

  async getSummary(ownerId: string, referenceCurrency: string): Promise<DashboardSummary> {
    const [fundSums, investmentSums, atRiskSums] = await Promise.all([
      this.monthlyCloses.sumAllFundAllocations(ownerId),
      this.monthlyCloses.sumAllInvestmentAllocations(ownerId),
      this.atRiskCapital.sumOutstandingByCurrency(ownerId),
    ]);

    const [fundsTotal, investmentsTotal, atRiskTotal] = await Promise.all([
      this.convertAndSum(fundSums, referenceCurrency),
      this.convertAndSum(investmentSums, referenceCurrency),
      this.convertAndSum(atRiskSums, referenceCurrency),
    ]);

    const currencies = new Set([
      ...fundSums.map((s) => s.currency),
      ...investmentSums.map((s) => s.currency),
      ...atRiskSums.map((s) => s.currency),
    ]);

    const breakdown = [...currencies].map((currency) => ({
      currency,
      funds: this.toMajorUnits(fundSums, currency),
      investments: this.toMajorUnits(investmentSums, currency),
      atRisk: this.toMajorUnits(atRiskSums, currency),
    }));

    return {
      referenceCurrency,
      fundsTotal: moneyToOutput(fundsTotal),
      investmentsTotal: moneyToOutput(investmentsTotal),
      atRiskTotal: moneyToOutput(atRiskTotal),
      breakdown,
    };
  }

  private toMajorUnits(sums: CurrencySum, currency: string): number {
    const entry = sums.find((s) => s.currency === currency);
    return entry ? Money.fromMinorUnits(entry.minorUnits, entry.currency).toMajorUnits() : 0;
  }

  private async convertAndSum(sums: CurrencySum, referenceCurrency: string): Promise<Money> {
    let total = Money.zero(referenceCurrency);
    for (const sum of sums) {
      const money = Money.fromMinorUnits(sum.minorUnits, sum.currency);
      const converted = await this.fx.convert(money, referenceCurrency);
      total = total.add(converted);
    }
    return total;
  }
}
