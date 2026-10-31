import { z } from "zod";

const envSchema = z.object({
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  ADMIN_USERNAME: z.string().min(1),
  ADMIN_PASSWORD: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().min(1).default("http://localhost:3000"),
  FX_API_BASE_URL: z.string().min(1).default("https://open.er-api.com/v6/latest"),
  FX_CACHE_TTL_HOURS: z.coerce.number().positive().default(24),
  OLLAMA_BASE_URL: z.string().min(1).default("http://finance-ollama:11434"),
  OLLAMA_MODEL: z.string().min(1).default("gemma4:e2b"),
  // Both optional — a missing key just means that provider is skipped by the
  // market-data router rather than a startup failure, so the feature can be
  // deployed before the user has signed up for either.
  TWELVEDATA_API_KEY: z.string().min(1).optional(),
  ITICK_API_KEY: z.string().min(1).optional(),
  MARKET_DATA_POLL_INTERVAL_MINUTES: z.coerce.number().positive().default(5),
  // MCP endpoint for an AI agent (see src/mcp). Off unless a token is set; it
  // listens on its own port so it can stay off the public ingress.
  MCP_TOKEN: z.string().min(32).optional(),
  MCP_PORT: z.coerce.number().int().positive().default(4100),
  // Whose data the MCP tools act on; defaults to the seeded admin.
  MCP_OWNER_USERNAME: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

export function loadEnv(): Env {
  if (!cachedEnv) {
    cachedEnv = envSchema.parse(process.env);
  }
  return cachedEnv;
}
