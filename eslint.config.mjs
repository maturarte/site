import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Camadas: o domínio e os casos de uso não conhecem framework nem infraestrutura.
const semFramework = {
  patterns: [
    { group: ["next", "next/*", "react", "react-dom", "@netlify/*"], message: "Domínio e aplicação não dependem de framework nem de serviço." },
    { group: ["@/infra/*", "@/ui/*", "@/app/*", "**/infra/**", "**/ui/**"], message: "Domínio e aplicação não importam infraestrutura nem interface." },
  ],
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "playwright-report/**", "test-results/**", ".netlify/**", "next-env.d.ts"]),
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      eqeqeq: ["error", "always"],
      "react/no-danger": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["src/dominio/**", "src/aplicacao/**"],
    rules: {
      "no-restricted-imports": ["error", semFramework],
    },
  },
  {
    files: ["src/dominio/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...semFramework.patterns,
            { group: ["@/aplicacao/*", "**/aplicacao/**"], message: "O domínio não depende dos casos de uso." },
          ],
        },
      ],
    },
  },
]);
