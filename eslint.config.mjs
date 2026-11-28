import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".remember/**",
    // local-only dashboard (plain Node + browser script), not part of the site
    "admin/**",
    // Cloudflare Pages Functions + dashboard source (plain JS for Workers, not part of the site)
    "functions/**",
    "dashboard-app/**",
    "scripts/**",
  ]),
]);

export default eslintConfig;
