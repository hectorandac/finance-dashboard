import { randomUUID } from "node:crypto";
import { Money, type MonthlyClose } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface MoneyDoc {
  minorUnits: number;
  currency: string;
}

interface CategoryEntryDoc {
  categoryId: string;
  categoryNameAtClose: string;
  categoryColorAtClose?: string;
  amount: MoneyDoc;
}

interface CategoryFundLinkSnapshotDoc {
  categoryId: string;
  fundId: string;
  fundNameAtClose: string;
  contributionPercentAtClose: number;
}

interface FundAllocationDoc {
  fundId: string;
  fundNameAtClose: string;
  categoryId: string;
  sharePercent: number;
  allocatedAmount: MoneyDoc;
}

interface InvestmentAllocationDoc {
  tierId: string;
  tierNameAtClose: string;
  targetAllocationPercentAtClose: number;
  allocatedAmount: MoneyDoc;
}

interface MonthlyCloseDocument {
  _id: string;
  ownerId: string;
  month: string;
  totalIncome: MoneyDoc;
  totalExpense: MoneyDoc;
  totalSaved: MoneyDoc;
  investmentContribution?: MoneyDoc;
  categoryEntries: CategoryEntryDoc[];
  categoryFundLinksAtClose: CategoryFundLinkSnapshotDoc[];
  fundAllocations: FundAllocationDoc[];
  investmentAllocations: InvestmentAllocationDoc[];
  createdAt: Date;
  updatedAt: Date;
  editHistory: { editedAt: Date; changedFields: string[] }[];
}

function money(doc: MoneyDoc): Money {
  return Money.fromMinorUnits(doc.minorUnits, doc.currency);
}

function moneyDoc(m: Money): MoneyDoc {
  return { minorUnits: m.minorUnits, currency: m.currency };
}

function toMonthlyClose(doc: MonthlyCloseDocument): MonthlyClose {
  return {
    id: doc._id,
    ownerId: doc.ownerId,
    month: doc.month,
    totalIncome: money(doc.totalIncome),
    totalExpense: money(doc.totalExpense),
    totalSaved: money(doc.totalSaved),
    ...(doc.investmentContribution !== undefined && {
      investmentContribution: money(doc.investmentContribution),
    }),
    categoryEntries: doc.categoryEntries.map((e) => ({
      categoryId: e.categoryId,
      categoryNameAtClose: e.categoryNameAtClose,
      ...(e.categoryColorAtClose !== undefined && { categoryColorAtClose: e.categoryColorAtClose }),
      amount: money(e.amount),
    })),
    categoryFundLinksAtClose: doc.categoryFundLinksAtClose,
    fundAllocations: doc.fundAllocations.map((a) => ({
      fundId: a.fundId,
      fundNameAtClose: a.fundNameAtClose,
      categoryId: a.categoryId,
      sharePercent: a.sharePercent,
      allocatedAmount: money(a.allocatedAmount),
    })),
    investmentAllocations: (doc.investmentAllocations ?? []).map((a) => ({
      tierId: a.tierId,
      tierNameAtClose: a.tierNameAtClose,
      targetAllocationPercentAtClose: a.targetAllocationPercentAtClose,
      allocatedAmount: money(a.allocatedAmount),
    })),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    editHistory: doc.editHistory,
  };
}

export interface NewMonthlyCloseInput {
  ownerId: string;
  month: string;
  totalIncome: Money;
  totalExpense: Money;
  totalSaved: Money;
  investmentContribution?: Money;
  categoryEntries: MonthlyClose["categoryEntries"];
  categoryFundLinksAtClose: MonthlyClose["categoryFundLinksAtClose"];
  fundAllocations: MonthlyClose["fundAllocations"];
  investmentAllocations: MonthlyClose["investmentAllocations"];
}

export class MonthlyCloseRepository {
  private readonly collection: Collection<MonthlyCloseDocument>;

  constructor(db: Db) {
    this.collection = db.collection<MonthlyCloseDocument>("monthlyCloses");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ ownerId: 1, month: 1 }, { unique: true });
    await this.collection.createIndex({ ownerId: 1, "fundAllocations.fundId": 1 });
    await this.collection.createIndex({ ownerId: 1, "categoryEntries.categoryId": 1 });
    await this.collection.createIndex({ ownerId: 1, "investmentAllocations.tierId": 1 });
  }

  async listForOwner(ownerId: string): Promise<MonthlyClose[]> {
    const docs = await this.collection.find({ ownerId }).sort({ month: -1 }).toArray();
    return docs.map(toMonthlyClose);
  }

  async findByMonth(ownerId: string, month: string): Promise<MonthlyClose | null> {
    const doc = await this.collection.findOne({ ownerId, month });
    return doc ? toMonthlyClose(doc) : null;
  }

  async create(input: NewMonthlyCloseInput): Promise<MonthlyClose> {
    const now = new Date();
    const doc: MonthlyCloseDocument = {
      _id: randomUUID(),
      ownerId: input.ownerId,
      month: input.month,
      totalIncome: moneyDoc(input.totalIncome),
      totalExpense: moneyDoc(input.totalExpense),
      totalSaved: moneyDoc(input.totalSaved),
      ...(input.investmentContribution !== undefined && {
        investmentContribution: moneyDoc(input.investmentContribution),
      }),
      categoryEntries: input.categoryEntries.map((e) => ({
        categoryId: e.categoryId,
        categoryNameAtClose: e.categoryNameAtClose,
        ...(e.categoryColorAtClose !== undefined && { categoryColorAtClose: e.categoryColorAtClose }),
        amount: moneyDoc(e.amount),
      })),
      categoryFundLinksAtClose: input.categoryFundLinksAtClose,
      fundAllocations: input.fundAllocations.map((a) => ({
        fundId: a.fundId,
        fundNameAtClose: a.fundNameAtClose,
        categoryId: a.categoryId,
        sharePercent: a.sharePercent,
        allocatedAmount: moneyDoc(a.allocatedAmount),
      })),
      investmentAllocations: input.investmentAllocations.map((a) => ({
        tierId: a.tierId,
        tierNameAtClose: a.tierNameAtClose,
        targetAllocationPercentAtClose: a.targetAllocationPercentAtClose,
        allocatedAmount: moneyDoc(a.allocatedAmount),
      })),
      createdAt: now,
      updatedAt: now,
      editHistory: [],
    };
    await this.collection.insertOne(doc);
    return toMonthlyClose(doc);
  }

  /** Reconciliation edit: replaces totals/entries/allocations, appends an audit entry, keeps identity. */
  async edit(
    ownerId: string,
    month: string,
    patch: {
      totalIncome?: Money;
      totalExpense?: Money;
      totalSaved?: Money;
      investmentContribution?: Money;
      categoryEntries?: MonthlyClose["categoryEntries"];
      categoryFundLinksAtClose?: MonthlyClose["categoryFundLinksAtClose"];
      fundAllocations?: MonthlyClose["fundAllocations"];
      investmentAllocations?: MonthlyClose["investmentAllocations"];
    },
    changedFields: string[],
  ): Promise<MonthlyClose | null> {
    const $set: Record<string, unknown> = { updatedAt: new Date() };
    if (patch.totalIncome) $set.totalIncome = moneyDoc(patch.totalIncome);
    if (patch.totalExpense) $set.totalExpense = moneyDoc(patch.totalExpense);
    if (patch.totalSaved) $set.totalSaved = moneyDoc(patch.totalSaved);
    if (patch.investmentContribution) $set.investmentContribution = moneyDoc(patch.investmentContribution);
    if (patch.categoryFundLinksAtClose) $set.categoryFundLinksAtClose = patch.categoryFundLinksAtClose;
    if (patch.categoryEntries) {
      $set.categoryEntries = patch.categoryEntries.map((e) => ({
        categoryId: e.categoryId,
        categoryNameAtClose: e.categoryNameAtClose,
        ...(e.categoryColorAtClose !== undefined && { categoryColorAtClose: e.categoryColorAtClose }),
        amount: moneyDoc(e.amount),
      }));
    }
    if (patch.fundAllocations) {
      $set.fundAllocations = patch.fundAllocations.map((a) => ({
        fundId: a.fundId,
        fundNameAtClose: a.fundNameAtClose,
        categoryId: a.categoryId,
        sharePercent: a.sharePercent,
        allocatedAmount: moneyDoc(a.allocatedAmount),
      }));
    }
    if (patch.investmentAllocations) {
      $set.investmentAllocations = patch.investmentAllocations.map((a) => ({
        tierId: a.tierId,
        tierNameAtClose: a.tierNameAtClose,
        targetAllocationPercentAtClose: a.targetAllocationPercentAtClose,
        allocatedAmount: moneyDoc(a.allocatedAmount),
      }));
    }

    const doc = await this.collection.findOneAndUpdate(
      { ownerId, month },
      {
        $set,
        $push: { editHistory: { editedAt: new Date(), changedFields } },
      },
      { returnDocument: "after" },
    );
    return doc ? toMonthlyClose(doc) : null;
  }

  /** Sums a fund's allocated amounts across every closed month, grouped by currency. */
  async sumFundAllocations(ownerId: string, fundId: string): Promise<{ minorUnits: number; currency: string }[]> {
    const results = await this.collection
      .aggregate<{ _id: string; total: number }>([
        { $match: { ownerId } },
        { $unwind: "$fundAllocations" },
        { $match: { "fundAllocations.fundId": fundId } },
        {
          $group: {
            _id: "$fundAllocations.allocatedAmount.currency",
            total: { $sum: "$fundAllocations.allocatedAmount.minorUnits" },
          },
        },
      ])
      .toArray();
    return results.map((r) => ({ currency: r._id, minorUnits: r.total }));
  }

  /** Actual spend per month for a category — the source data for budget insights. */
  async listCategoryHistory(
    ownerId: string,
    categoryId: string,
  ): Promise<{ month: string; amount: Money }[]> {
    const docs = await this.collection
      .find({ ownerId, "categoryEntries.categoryId": categoryId })
      .sort({ month: 1 })
      .toArray();
    return docs.flatMap((doc) =>
      doc.categoryEntries
        .filter((e) => e.categoryId === categoryId)
        .map((e) => ({ month: doc.month, amount: money(e.amount) })),
    );
  }

  async listFundHistory(
    ownerId: string,
    fundId: string,
  ): Promise<{ month: string; categoryId: string; sharePercent: number; allocatedAmount: Money }[]> {
    const docs = await this.collection
      .find({ ownerId, "fundAllocations.fundId": fundId })
      .sort({ month: -1 })
      .toArray();
    return docs.flatMap((doc) =>
      doc.fundAllocations
        .filter((a) => a.fundId === fundId)
        .map((a) => ({
          month: doc.month,
          categoryId: a.categoryId,
          sharePercent: a.sharePercent,
          allocatedAmount: money(a.allocatedAmount),
        })),
    );
  }

  /** Sums a tier's allocated amounts across every closed month, grouped by currency. */
  async sumInvestmentAllocations(
    ownerId: string,
    tierId: string,
  ): Promise<{ minorUnits: number; currency: string }[]> {
    const results = await this.collection
      .aggregate<{ _id: string; total: number }>([
        { $match: { ownerId } },
        { $unwind: "$investmentAllocations" },
        { $match: { "investmentAllocations.tierId": tierId } },
        {
          $group: {
            _id: "$investmentAllocations.allocatedAmount.currency",
            total: { $sum: "$investmentAllocations.allocatedAmount.minorUnits" },
          },
        },
      ])
      .toArray();
    return results.map((r) => ({ currency: r._id, minorUnits: r.total }));
  }

  /** Sums every fund's allocated amounts across every closed month, grouped by currency. */
  async sumAllFundAllocations(ownerId: string): Promise<{ minorUnits: number; currency: string }[]> {
    const results = await this.collection
      .aggregate<{ _id: string; total: number }>([
        { $match: { ownerId } },
        { $unwind: "$fundAllocations" },
        {
          $group: {
            _id: "$fundAllocations.allocatedAmount.currency",
            total: { $sum: "$fundAllocations.allocatedAmount.minorUnits" },
          },
        },
      ])
      .toArray();
    return results.map((r) => ({ currency: r._id, minorUnits: r.total }));
  }

  /** Sums every tier's allocated amounts across every closed month, grouped by currency. */
  async sumAllInvestmentAllocations(ownerId: string): Promise<{ minorUnits: number; currency: string }[]> {
    const results = await this.collection
      .aggregate<{ _id: string; total: number }>([
        { $match: { ownerId } },
        { $unwind: "$investmentAllocations" },
        {
          $group: {
            _id: "$investmentAllocations.allocatedAmount.currency",
            total: { $sum: "$investmentAllocations.allocatedAmount.minorUnits" },
          },
        },
      ])
      .toArray();
    return results.map((r) => ({ currency: r._id, minorUnits: r.total }));
  }
}
