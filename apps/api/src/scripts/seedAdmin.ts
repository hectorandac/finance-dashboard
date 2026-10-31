import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadEnv } from "../config/env.js";
import { closeMongo, connectMongo } from "../db/mongoClient.js";
import { UserRepository } from "../repositories/userRepository.js";
import { AuthService } from "../services/authService.js";

try {
  const rootEnvPath = fileURLToPath(new URL("../../../../.env", import.meta.url));
  process.loadEnvFile(rootEnvPath);
} catch {
  // .env is optional — in Docker/production, env vars are injected directly.
}

async function main(): Promise<void> {
  const env = loadEnv();
  const db = await connectMongo(env.MONGO_URI);
  const users = new UserRepository(db);
  await users.ensureIndexes();

  const passwordHash = await AuthService.hashPassword(env.ADMIN_PASSWORD);
  await users.upsertByUsername({
    id: randomUUID(),
    username: env.ADMIN_USERNAME,
    passwordHash,
  });

  console.log(`Seeded/updated admin user "${env.ADMIN_USERNAME}"`);
  await closeMongo();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
