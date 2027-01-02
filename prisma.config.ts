import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // マイグレーションはロックを使うため、Neonのプール接続（-pooler）ではなく直接接続で実行する
    url: process.env["DATABASE_URL"]?.replace(/-pooler(?=\.[^@/]*\.neon\.tech)/, ""),
  },
});
