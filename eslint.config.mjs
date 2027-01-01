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
    "website/**",
  ]),
  // Disable Next.js-specific rules for non-Next.js packages
  {
    files: ["apps/api/**/*.ts", "apps/api/**/*.tsx", "packages/**/*.ts", "packages/**/*.tsx"],
    rules: {
      "no-html-link-for-pages": "off",
    },
  },
]);

export default eslintConfig;
