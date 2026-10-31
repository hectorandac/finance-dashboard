import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import Fastify, { type FastifyInstance } from "fastify";
import type { Db } from "mongodb";
import authPlugin from "./plugins/authPlugin.js";
import { AssetRepository } from "./repositories/assetRepository.js";
import { AtRiskCapitalRepository } from "./repositories/atRiskCapitalRepository.js";
import { CategoryFundLinkRepository } from "./repositories/categoryFundLinkRepository.js";
import { CategoryRepository } from "./repositories/categoryRepository.js";
import { FundRepository } from "./repositories/fundRepository.js";
import { FxRateRepository } from "./repositories/fxRateRepository.js";
import { GraphLayoutRepository } from "./repositories/graphLayoutRepository.js";
import { HoldingRepository } from "./repositories/holdingRepository.js";
import { InvestmentTierRepository } from "./repositories/investmentTierRepository.js";
import { LocalExpenseSyncRepository } from "./repositories/localExpenseSyncRepository.js";
import { MonthlyCloseRepository } from "./repositories/monthlyCloseRepository.js";
import { PerformanceEntryRepository } from "./repositories/performanceEntryRepository.js";
import { ProviderUsageRepository } from "./repositories/providerUsageRepository.js";
import { QuoteCacheRepository } from "./repositories/quoteCacheRepository.js";
import { UserRepository } from "./repositories/userRepository.js";
import { assetRoutes } from "./routes/assets.js";
import { atRiskCapitalRoutes } from "./routes/atRiskCapital.js";
import { authRoutes } from "./routes/auth.js";
import { budgetInsightRoutes } from "./routes/budgetInsights.js";
import { categoryFundLinkRoutes } from "./routes/categoryFundLinks.js";
import { categoryRoutes } from "./routes/categories.js";
import { currencyRoutes } from "./routes/currencies.js";
import { dashboardSummaryRoutes } from "./routes/dashboardSummary.js";
import { expenseExtractionRoutes } from "./routes/expenseExtraction.js";
import { fundRoutes } from "./routes/funds.js";
import { graphLayoutRoutes } from "./routes/graphLayout.js";
import { healthRoutes } from "./routes/health.js";
import { holdingRoutes } from "./routes/holdings.js";
import { investmentDashboardRoutes } from "./routes/investmentDashboard.js";
import { investmentTierRoutes } from "./routes/investmentTiers.js";
import { localExpenseSyncRoutes } from "./routes/localExpenseSync.js";
import { monthlyCloseRoutes } from "./routes/monthlyCloses.js";
import { portfolioRoutes } from "./routes/portfolio.js";
import { AssetService } from "./services/assetService.js";
import { AtRiskCapitalService } from "./services/atRiskCapitalService.js";
import { AuthService } from "./services/authService.js";
import { BudgetInsightService } from "./services/budgetInsightService.js";
import { CategoryFundLinkService } from "./services/categoryFundLinkService.js";
import { CategoryService } from "./services/categoryService.js";
import { DashboardSummaryService } from "./services/dashboardSummaryService.js";
import { ExpenseExtractionService } from "./services/expenseExtractionService.js";
import { FundService } from "./services/fundService.js";
import { FxService } from "./services/fxService.js";
import { GraphLayoutService } from "./services/graphLayoutService.js";
import { InvestmentDashboardService } from "./services/investmentDashboardService.js";
import { InvestmentTierService } from "./services/investmentTierService.js";
import { LocalExpenseSyncService } from "./services/localExpenseSyncService.js";
import { ItickProvider } from "./services/marketData/itickProvider.js";
import { MarketDataRouter } from "./services/marketData/marketDataRouter.js";
import { MarketDataService } from "./services/marketData/marketDataService.js";
import { TwelveDataProvider } from "./services/marketData/twelveDataProvider.js";
import type { MarketDataProvider } from "./services/marketData/types.js";
import { MonthlyCloseService } from "./services/monthlyCloseService.js";
import { OllamaService } from "./services/ollamaService.js";
import { PortfolioService } from "./services/portfolioService.js";

export interface AppDeps {
  db: Db;
  webOrigin: string;
  jwtSecret: string;
  fxApiBaseUrl: string;
  fxCacheTtlHours: number;
  /** Test-only injection point — defaults to the global fetch. */
  fxFetchImpl?: typeof fetch;
  ollamaBaseUrl: string;
  ollamaModel: string;
  /** Test-only injection point — defaults to the global fetch. */
  ollamaFetchImpl?: typeof fetch;
  marketDataPollIntervalMinutes: number;
  twelveDataApiKey?: string;
  itickApiKey?: string;
  /** Test-only injection points — default to the global fetch. */
  twelveDataFetchImpl?: typeof fetch;
  itickFetchImpl?: typeof fetch;
}

export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  app.decorate("db", deps.db);

  const userRepository = new UserRepository(deps.db);
  await userRepository.ensureIndexes();
  app.decorate("userRepository", userRepository);
  app.decorate("authService", new AuthService(userRepository));

  const categoryRepository = new CategoryRepository(deps.db);
  await categoryRepository.ensureIndexes();
  app.decorate("categoryRepository", categoryRepository);
  app.decorate("categoryService", new CategoryService(categoryRepository));

  const fundRepository = new FundRepository(deps.db);
  await fundRepository.ensureIndexes();
  app.decorate("fundRepository", fundRepository);

  const categoryFundLinkRepository = new CategoryFundLinkRepository(deps.db);
  await categoryFundLinkRepository.ensureIndexes();
  app.decorate("categoryFundLinkRepository", categoryFundLinkRepository);

  const monthlyCloseRepository = new MonthlyCloseRepository(deps.db);
  await monthlyCloseRepository.ensureIndexes();
  app.decorate("monthlyCloseRepository", monthlyCloseRepository);

  const investmentTierRepository = new InvestmentTierRepository(deps.db);
  await investmentTierRepository.ensureIndexes();
  app.decorate("investmentTierRepository", investmentTierRepository);

  const assetRepository = new AssetRepository(deps.db);
  await assetRepository.ensureIndexes();
  app.decorate("assetRepository", assetRepository);

  const performanceEntryRepository = new PerformanceEntryRepository(deps.db);
  await performanceEntryRepository.ensureIndexes();
  app.decorate("performanceEntryRepository", performanceEntryRepository);

  const graphLayoutRepository = new GraphLayoutRepository(deps.db);
  await graphLayoutRepository.ensureIndexes();
  app.decorate("graphLayoutRepository", graphLayoutRepository);
  app.decorate("graphLayoutService", new GraphLayoutService(graphLayoutRepository));

  const atRiskCapitalRepository = new AtRiskCapitalRepository(deps.db);
  await atRiskCapitalRepository.ensureIndexes();
  app.decorate("atRiskCapitalRepository", atRiskCapitalRepository);
  app.decorate("atRiskCapitalService", new AtRiskCapitalService(atRiskCapitalRepository));

  const fxRateRepository = new FxRateRepository(deps.db);
  await fxRateRepository.ensureIndexes();
  app.decorate("fxRateRepository", fxRateRepository);
  const fxService = new FxService(fxRateRepository, {
    apiBaseUrl: deps.fxApiBaseUrl,
    cacheTtlHours: deps.fxCacheTtlHours,
    ...(deps.fxFetchImpl !== undefined && { fetchImpl: deps.fxFetchImpl }),
  });
  app.decorate("fxService", fxService);
  app.decorate(
    "dashboardSummaryService",
    new DashboardSummaryService(monthlyCloseRepository, atRiskCapitalRepository, fxService),
  );
  app.decorate("budgetInsightService", new BudgetInsightService(categoryRepository, monthlyCloseRepository));

  app.decorate(
    "fundService",
    new FundService(fundRepository, categoryFundLinkRepository, monthlyCloseRepository),
  );
  app.decorate(
    "categoryFundLinkService",
    new CategoryFundLinkService(categoryFundLinkRepository, categoryRepository, fundRepository),
  );
  app.decorate(
    "monthlyCloseService",
    new MonthlyCloseService(
      monthlyCloseRepository,
      categoryRepository,
      categoryFundLinkRepository,
      fundRepository,
      investmentTierRepository,
    ),
  );
  app.decorate(
    "investmentTierService",
    new InvestmentTierService(investmentTierRepository, assetRepository, performanceEntryRepository),
  );
  app.decorate(
    "assetService",
    new AssetService(assetRepository, investmentTierRepository, performanceEntryRepository),
  );
  app.decorate(
    "investmentDashboardService",
    new InvestmentDashboardService(investmentTierRepository, assetRepository, performanceEntryRepository),
  );

  const ollamaService = new OllamaService({
    baseUrl: deps.ollamaBaseUrl,
    model: deps.ollamaModel,
    ...(deps.ollamaFetchImpl !== undefined && { fetchImpl: deps.ollamaFetchImpl }),
  });
  app.decorate("ollamaService", ollamaService);
  app.decorate("expenseExtractionService", new ExpenseExtractionService(categoryRepository, ollamaService));

  const localExpenseSyncRepository = new LocalExpenseSyncRepository(deps.db);
  await localExpenseSyncRepository.ensureIndexes();
  app.decorate("localExpenseSyncRepository", localExpenseSyncRepository);
  app.decorate("localExpenseSyncService", new LocalExpenseSyncService(localExpenseSyncRepository));

  const holdingRepository = new HoldingRepository(deps.db);
  await holdingRepository.ensureIndexes();
  app.decorate("holdingRepository", holdingRepository);

  const quoteCacheRepository = new QuoteCacheRepository(deps.db);
  await quoteCacheRepository.ensureIndexes();
  app.decorate("quoteCacheRepository", quoteCacheRepository);

  const providerUsageRepository = new ProviderUsageRepository(deps.db);
  await providerUsageRepository.ensureIndexes();
  app.decorate("providerUsageRepository", providerUsageRepository);

  // Both adapters are wired up whenever a key is configured — the router
  // spreads requests across whichever are available rather than picking one
  // "active" provider, per-market, falling back on a gap or a rate-limit.
  const marketDataProviders: MarketDataProvider[] = [];
  if (deps.twelveDataApiKey) {
    marketDataProviders.push(
      new TwelveDataProvider({
        apiKey: deps.twelveDataApiKey,
        ...(deps.twelveDataFetchImpl !== undefined && { fetchImpl: deps.twelveDataFetchImpl }),
      }),
    );
  }
  if (deps.itickApiKey) {
    marketDataProviders.push(
      new ItickProvider({
        apiKey: deps.itickApiKey,
        ...(deps.itickFetchImpl !== undefined && { fetchImpl: deps.itickFetchImpl }),
      }),
    );
  }
  const marketDataRouter = new MarketDataRouter(marketDataProviders, providerUsageRepository, {
    preference: {
      US: ["twelvedata", "itick"],
      KR: ["itick", "twelvedata"],
      JP: ["itick", "twelvedata"],
      HK: ["itick", "twelvedata"],
    },
    dailyCaps: { twelvedata: 800 },
  });
  const marketDataService = new MarketDataService(
    marketDataRouter,
    quoteCacheRepository,
    deps.marketDataPollIntervalMinutes * 2 * 60 * 1000,
  );
  app.decorate("marketDataService", marketDataService);
  app.decorate("portfolioService", new PortfolioService(holdingRepository, marketDataService));

  await app.register(cors, { origin: deps.webOrigin, credentials: true });
  await app.register(multipart, { limits: { fileSize: 8 * 1024 * 1024 } });
  await app.register(authPlugin, { jwtSecret: deps.jwtSecret });
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(categoryRoutes);
  await app.register(fundRoutes);
  await app.register(categoryFundLinkRoutes);
  await app.register(monthlyCloseRoutes);
  await app.register(investmentTierRoutes);
  await app.register(assetRoutes);
  await app.register(investmentDashboardRoutes);
  await app.register(atRiskCapitalRoutes);
  await app.register(currencyRoutes);
  await app.register(dashboardSummaryRoutes);
  await app.register(budgetInsightRoutes);
  await app.register(graphLayoutRoutes);
  await app.register(expenseExtractionRoutes);
  await app.register(localExpenseSyncRoutes);
  await app.register(holdingRoutes);
  await app.register(portfolioRoutes);

  return app;
}

declare module "fastify" {
  interface FastifyInstance {
    db: Db;
    userRepository: UserRepository;
    authService: AuthService;
    categoryRepository: CategoryRepository;
    categoryService: CategoryService;
    fundRepository: FundRepository;
    fundService: FundService;
    categoryFundLinkRepository: CategoryFundLinkRepository;
    categoryFundLinkService: CategoryFundLinkService;
    monthlyCloseRepository: MonthlyCloseRepository;
    monthlyCloseService: MonthlyCloseService;
    investmentTierRepository: InvestmentTierRepository;
    investmentTierService: InvestmentTierService;
    assetRepository: AssetRepository;
    assetService: AssetService;
    performanceEntryRepository: PerformanceEntryRepository;
    investmentDashboardService: InvestmentDashboardService;
    atRiskCapitalRepository: AtRiskCapitalRepository;
    atRiskCapitalService: AtRiskCapitalService;
    fxRateRepository: FxRateRepository;
    fxService: FxService;
    dashboardSummaryService: DashboardSummaryService;
    budgetInsightService: BudgetInsightService;
    graphLayoutRepository: GraphLayoutRepository;
    graphLayoutService: GraphLayoutService;
    ollamaService: OllamaService;
    expenseExtractionService: ExpenseExtractionService;
    localExpenseSyncRepository: LocalExpenseSyncRepository;
    localExpenseSyncService: LocalExpenseSyncService;
    holdingRepository: HoldingRepository;
    quoteCacheRepository: QuoteCacheRepository;
    providerUsageRepository: ProviderUsageRepository;
    marketDataService: MarketDataService;
    portfolioService: PortfolioService;
  }
}
