import { fileURLToPath } from "node:url";

import { buildApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { closeMongo, connectMongo } from "./db/mongoClient.js";
import { buildMcpApp } from "./mcp/mcpServer.js";
import { MarketDataPoller } from "./services/marketData/marketDataPoller.js";

try {
  // src/index.ts and dist/index.js are both three levels under the repo root
  // (apps/api/{src,dist}/index.*), so the same relative path finds the root
  // .env whether running via tsx or the compiled output.
  const rootEnvPath = fileURLToPath(new URL("../../../.env", import.meta.url));
  process.loadEnvFile(rootEnvPath);
} catch {
  // .env is optional — in Docker/production, env vars are injected directly.
}

async function main(): Promise<void> {
  const env = loadEnv();
  const db = await connectMongo(env.MONGO_URI);
  const app = await buildApp({
    db,
    webOrigin: env.WEB_ORIGIN,
    jwtSecret: env.JWT_SECRET,
    fxApiBaseUrl: env.FX_API_BASE_URL,
    fxCacheTtlHours: env.FX_CACHE_TTL_HOURS,
    ollamaBaseUrl: env.OLLAMA_BASE_URL,
    ollamaModel: env.OLLAMA_MODEL,
    marketDataPollIntervalMinutes: env.MARKET_DATA_POLL_INTERVAL_MINUTES,
    ...(env.TWELVEDATA_API_KEY !== undefined && { twelveDataApiKey: env.TWELVEDATA_API_KEY }),
    ...(env.ITICK_API_KEY !== undefined && { itickApiKey: env.ITICK_API_KEY }),
  });

  const marketDataPoller = new MarketDataPoller(
    app.holdingRepository,
    app.marketDataService,
    env.MARKET_DATA_POLL_INTERVAL_MINUTES,
  );
  marketDataPoller.start();

  const mcp = env.MCP_TOKEN
    ? await buildMcpApp(app, { token: env.MCP_TOKEN, ownerUsername: env.MCP_OWNER_USERNAME ?? env.ADMIN_USERNAME })
    : undefined;

  const shutdown = async (): Promise<void> => {
    marketDataPoller.stop();
    await mcp?.close();
    await app.close();
    await closeMongo();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  await mcp?.listen({ port: env.MCP_PORT, host: "0.0.0.0" });
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
