import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    ".next/**",
    "out/**",
    "next-env.d.ts",
    "is373-ci-cd/**",
    "hosting/**",
    "my-server-studio2/**",
    "my-app-studio/**",
    "project 2/**",
    "project-2/**",
    "project3/**",
    "scripts/**",
  ]),
]);
