import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

/**
 * Tools are task-shaped, not one per REST route: every tool definition is sent
 * to the model on every turn, so fewer, broader tools cost less context.
 *
 * Each tool calls the app's own REST routes in-process (app.inject) as the
 * owner, so validation, allocation recompute, edit history and serialization
 * are exactly what the web and mobile clients get. Nothing here touches Mongo.
 *
 * Guardrails live here, in code: there are no delete tools (deletes stay in the
 * web UI), and editing an earlier month or changing the budget structure needs
 * `confirmedByOwner: true`, which the agent may only set after the owner said yes.
 */

const MONTH = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "YYYY-MM");
const MONEY = z.object({
  amount: z.number().finite().describe("Major units, e.g. 12500 for ₩12,500"),
  currency: z.string().describe("ISO code, e.g. KRW, USD"),
});
const CATEGORY_ENTRIES = z
  .array(z.object({ categoryId: z.string(), amount: MONEY }))
  .min(1)
  .describe("Spending per category for the month");
const CONFIRMED = z
  .boolean()
  .optional()
  .describe("Set true only after the owner explicitly approved this exact change in conversation");

export interface OwnerRequest {
  (method: "GET" | "POST" | "PATCH" | "PUT", url: string, body?: unknown): Promise<{ status: number; body: unknown }>;
}

export interface ToolContext {
  call: OwnerRequest;
  log: FastifyInstance["log"];
  /** Current month (YYYY-MM) in the server's TZ. */
  currentMonth: () => string;
}

function ok(data: unknown): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(data) }] };
}

function fail(message: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text: message }] };
}

/**
 * One section of a read tool. A failing section (e.g. the FX provider is down)
 * comes back as `{ error }` instead of failing the whole tool.
 */
async function read(ctx: ToolContext, url: string): Promise<unknown> {
  const res = await ctx.call("GET", url);
  if (res.status === 404) return null;
  if (res.status >= 400) return { error: `GET ${url}: HTTP ${res.status}`, detail: res.body };
  return res.body;
}

async function write(
  ctx: ToolContext,
  tool: string,
  method: "POST" | "PATCH",
  url: string,
  body?: unknown,
): Promise<CallToolResult> {
  const res = await ctx.call(method, url, body);
  ctx.log.info({ mcpTool: tool, method, url, body, status: res.status }, "mcp write");
  if (res.status >= 400) return fail(`HTTP ${res.status}: ${JSON.stringify(res.body)}`);
  return ok(res.body);
}

const SETUP_ROUTES = {
  category: "/categories",
  fund: "/funds",
  category_fund_link: "/category-fund-links",
  investment_tier: "/investment-tiers",
  asset: "/assets",
  holding: "/holdings",
  at_risk_capital: "/at-risk-capital",
} as const;

/** Budget structure: changing these reshapes every later close, so they need the owner's OK. */
const STRUCTURAL = new Set(["category", "fund", "category_fund_link", "investment_tier"]);

export function registerTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "overview",
    {
      title: "Month overview",
      description:
        "Where a month stands: the dashboard summary (net worth, savings, funds), the month's close if it exists " +
        "(income, spending per category, savings, fund allocations), and the phone app's unsynced expense draft. " +
        "Start here.",
      inputSchema: {
        month: MONTH.optional().describe("Defaults to the current month"),
        currency: z.string().optional().describe("Reference currency for the summary, e.g. KRW"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ month, currency }) => {
      const m = month ?? ctx.currentMonth();
      const q = currency ? `?currency=${encodeURIComponent(currency)}` : "";
      const [summary, close, draft] = await Promise.all([
        read(ctx, `/dashboard/summary${q}`),
        read(ctx, `/monthly-closes/${m}`),
        read(ctx, `/local-expense-sync/${m}`),
      ]);
      return ok({ month: m, summary, close, phoneDraft: draft });
    },
  );

  server.registerTool(
    "list_setup",
    {
      title: "Budget setup",
      description:
        "The budget structure and the ids other tools need: categories (with monthly budget targets), funds, " +
        "category-to-fund links (what share of a category's spending feeds each fund), investment tiers, and " +
        "supported currencies.",
      inputSchema: { includeInactive: z.boolean().optional().describe("Include deactivated categories") },
      annotations: { readOnlyHint: true },
    },
    async ({ includeInactive }) => {
      const [categories, funds, links, tiers, currencies] = await Promise.all([
        read(ctx, `/categories${includeInactive ? "?includeInactive=true" : ""}`),
        read(ctx, "/funds"),
        read(ctx, "/category-fund-links"),
        read(ctx, "/investment-tiers"),
        read(ctx, "/currencies"),
      ]);
      return ok({ categories, funds, categoryFundLinks: links, investmentTiers: tiers, currencies });
    },
  );

  server.registerTool(
    "list_months",
    {
      title: "Closed months",
      description: "Every closed month with its totals (income, spending, saved, invested), oldest first. Use get_month for detail.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const res = (await read(ctx, "/monthly-closes")) as { monthlyCloses?: Record<string, unknown>[] } | null;
      const months = (res?.monthlyCloses ?? [])
        .map((c) => ({
          month: c.month,
          totalIncome: c.totalIncome,
          totalExpense: c.totalExpense,
          totalSaved: c.totalSaved,
          investmentContribution: c.investmentContribution,
          updatedAt: c.updatedAt,
        }))
        .sort((a, b) => String(a.month).localeCompare(String(b.month)));
      return ok({ months });
    },
  );

  server.registerTool(
    "get_month",
    {
      title: "Month detail",
      description: "One closed month in full: category entries, fund and investment allocations, and its edit history.",
      inputSchema: { month: MONTH },
      annotations: { readOnlyHint: true },
    },
    async ({ month }) => ok((await read(ctx, `/monthly-closes/${month}`)) ?? { month, closed: false }),
  );

  server.registerTool(
    "category_trend",
    {
      title: "Category trend",
      description: "A category's spending across months against its budget target.",
      inputSchema: { categoryId: z.string() },
      annotations: { readOnlyHint: true },
    },
    async ({ categoryId }) => ok(await read(ctx, `/budget-insights/${encodeURIComponent(categoryId)}`)),
  );

  server.registerTool(
    "fund_history",
    {
      title: "Fund history",
      description: "A fund's balance and how it grew month by month.",
      inputSchema: { fundId: z.string() },
      annotations: { readOnlyHint: true },
    },
    async ({ fundId }) => ok(await read(ctx, `/funds/${encodeURIComponent(fundId)}/history`)),
  );

  server.registerTool(
    "investments",
    {
      title: "Investments",
      description:
        "Investment side: tier dashboard (allocation vs target, drift), stock/ETF holdings with live quotes, and " +
        "at-risk capital (money lent out).",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const [dashboard, portfolio, holdings, atRisk] = await Promise.all([
        read(ctx, "/investments/dashboard"),
        read(ctx, "/portfolio/summary"),
        read(ctx, "/holdings"),
        read(ctx, "/at-risk-capital"),
      ]);
      return ok({ dashboard, portfolio, holdings, atRiskCapital: atRisk });
    },
  );

  server.registerTool(
    "quick_add_expense",
    {
      title: "Log an expense",
      description:
        "Add an amount to a category for a month (adds to what's already there; creates the month with zero " +
        "income/saved if it isn't closed yet). Earlier months need confirmedByOwner.",
      inputSchema: {
        categoryId: z.string(),
        amount: MONEY,
        month: MONTH.optional().describe("Defaults to the current month"),
        confirmedByOwner: CONFIRMED,
      },
    },
    async ({ categoryId, amount, month, confirmedByOwner }) => {
      const m = month ?? ctx.currentMonth();
      if (m < ctx.currentMonth() && !confirmedByOwner) {
        return fail(`${m} is an earlier month: ask the owner first, then retry with confirmedByOwner: true.`);
      }
      return write(ctx, "quick_add_expense", "POST", `/monthly-closes/${m}/quick-add`, { categoryId, amount });
    },
  );

  server.registerTool(
    "close_month",
    {
      title: "Close a month",
      description:
        "Record a month that has no close yet: income, amount saved, optional investment contribution, and " +
        "spending per category. Fund and investment allocations are computed by the app. Use dryRun to see the " +
        "computed allocation without saving. Fails if the month is already closed (use edit_month).",
      inputSchema: {
        month: MONTH,
        totalIncome: MONEY,
        totalSaved: MONEY,
        investmentContribution: MONEY.optional(),
        categoryEntries: CATEGORY_ENTRIES,
        dryRun: z.boolean().optional(),
      },
    },
    async ({ dryRun, ...request }) => {
      if (dryRun) {
        const res = await ctx.call("POST", "/monthly-closes/preview-allocation", request);
        return res.status >= 400 ? fail(`HTTP ${res.status}: ${JSON.stringify(res.body)}`) : ok(res.body);
      }
      return write(ctx, "close_month", "POST", "/monthly-closes", request);
    },
  );

  server.registerTool(
    "edit_month",
    {
      title: "Edit a closed month",
      description:
        "Change a closed month's totals or category entries (categoryEntries replaces the whole list). The app " +
        "keeps an edit history. Any month before the current one needs confirmedByOwner.",
      inputSchema: {
        month: MONTH,
        totalIncome: MONEY.optional(),
        totalSaved: MONEY.optional(),
        investmentContribution: MONEY.optional(),
        categoryEntries: CATEGORY_ENTRIES.optional(),
        confirmedByOwner: CONFIRMED,
      },
    },
    async ({ month, confirmedByOwner, ...patch }) => {
      if (month < ctx.currentMonth() && !confirmedByOwner) {
        return fail(`${month} is an earlier month: ask the owner first, then retry with confirmedByOwner: true.`);
      }
      return write(ctx, "edit_month", "PATCH", `/monthly-closes/${month}`, patch);
    },
  );

  server.registerTool(
    "change_setup",
    {
      title: "Create or update setup",
      description:
        "Create or update one record. Entities and their fields:\n" +
        "- category: name, color (#rrggbb), monthlyBudgetTarget (money), active (false deactivates)\n" +
        "- fund: name\n" +
        "- category_fund_link: categoryId, fundId, contributionPercent (0-100); update: fundId, contributionPercent\n" +
        "- investment_tier: name, targetAllocationPercent, benchmarkPercent\n" +
        "- asset: tierId, name, descriptionMarkdown, externalLinks\n" +
        "- holding: symbol, market (US/KR/JP/HK), assetType (stock/etf), name, quantity, costBasis (money)\n" +
        "- at_risk_capital: description, principal (money), dateLent (YYYY-MM-DD), counterparty, notes; " +
        "update: status, description, counterparty, notes\n" +
        "category, fund, category_fund_link and investment_tier shape the budget: they need confirmedByOwner. " +
        "There is no delete; deletes are done by the owner in the web app.",
      inputSchema: {
        entity: z.enum(["category", "fund", "category_fund_link", "investment_tier", "asset", "holding", "at_risk_capital"]),
        action: z.enum(["create", "update"]),
        id: z.string().optional().describe("Required for update"),
        data: z.record(z.string(), z.unknown()).describe("Fields as listed above"),
        confirmedByOwner: CONFIRMED,
      },
    },
    async ({ entity, action, id, data, confirmedByOwner }) => {
      if (STRUCTURAL.has(entity) && !confirmedByOwner) {
        return fail(`Changing a ${entity} reshapes the budget: ask the owner first, then retry with confirmedByOwner: true.`);
      }
      const base = SETUP_ROUTES[entity];
      if (action === "create") return write(ctx, "change_setup", "POST", base, data);
      if (!id) return fail("update needs an id (see list_setup / investments)");
      return write(ctx, "change_setup", "PATCH", `${base}/${encodeURIComponent(id)}`, data);
    },
  );

  server.registerTool(
    "record_asset_performance",
    {
      title: "Record asset performance",
      description: "Record an asset's return for a month (percent, e.g. 4.2 or -1.5).",
      inputSchema: {
        assetId: z.string(),
        month: MONTH,
        performancePercent: z.number(),
        note: z.string().max(500).optional(),
      },
    },
    async ({ assetId, ...entry }) =>
      write(ctx, "record_asset_performance", "POST", `/assets/${encodeURIComponent(assetId)}/performance-entries`, entry),
  );
}
