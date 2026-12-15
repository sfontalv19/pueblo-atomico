import "dotenv/config";
import { defineConfig } from "prisma/config";

// El CLI (migraciones) usa la conexión DIRECTA de Neon (sin pooler).
// La app en runtime usa DATABASE_URL (pooled) vía el adapter de Neon: ver src/lib/prisma.ts.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
