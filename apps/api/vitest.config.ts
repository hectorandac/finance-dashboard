import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    testTimeout: 30_000,
    // Every test file starts its own in-memory MongoDB; under full parallelism
    // that alone can exceed the 10s default.
    hookTimeout: 60_000,
  },
});
