import { defineConfig } from "prisma/config";

// Prisma CLI does not load .env automatically when prisma.config.ts is present.
// Node's built-in loader keeps existing environment variables (e.g. on Vercel)
// and silently skips when there is no .env file.
if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // No .env file — rely on the process environment.
  }
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
