import path from "node:path";
import { fileURLToPath } from "node:url";

/* global process */
/** @type {import("next").NextConfig} */
const nextConfig = {
  output: process.env.VERCEL === "1" ? undefined : "standalone",
  serverExternalPackages: [
    "exceljs",
    "pdf-lib",
    ...(process.env.NODE_ENV === "development" ? ["drizzle-orm", "postgres", "web-push"] : []),
  ],
  outputFileTracingIncludes: {
    "/api/v1/admin/*": ["../../packages/reporting/assets/*.png"],
  },
  experimental: { cpus: 1, memoryBasedWorkersCount: false },
  outputFileTracingRoot: path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
  ),
};

export default nextConfig;
