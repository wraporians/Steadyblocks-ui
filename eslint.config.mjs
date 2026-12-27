import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

/**
 * Steadyblocks flat ESLint config.
 *
 * One config for the whole workspace: package/app lint scripts run ESLint
 * against their own sources with `--config ../../eslint.config.mjs`, and
 * `pnpm lint:root` (eslint .) covers root scripts/config too.
 * Generated and built output is never linted.
 */
export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/storybook-static/**",
      "apps/docs/dist/**",
      "**/registry.generated.ts",
      ".turbo/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // TypeScript (strict) is the type gate; ESLint guards code quality.
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", destructuredArrayIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "smart"],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
  {
    // CLI, MCP server, docs generator and release/audit scripts print to stdout.
    files: [
      "**/packages/cli/src/**/*.ts",
      "**/packages/mcp/src/**/*.ts",
      "**/apps/docs/src/**/*.mjs",
      "**/scripts/**/*.mjs",
      "**/packages/cli/scripts/**/*.mjs",
      // Package-relative variants: lint scripts run inside each package
      // with --config ../../eslint.config.mjs, so paths are cwd-relative.
      "src/index.ts", "src/lib.ts", "src/tools.ts",
      "src/build.mjs", "src/dev.mjs", "src/site.mjs", "scripts/**/*.mjs",
    ],
    rules: { "no-console": "off" },
  },
  {
    // React adapters + stories: hooks rules (existing exhaustive-deps
    // disable comments in overlay code refer to this plugin).
    files: ["**/packages/react/**/*.{ts,tsx}", "**/packages/react-native/**/*.{ts,tsx}", "src/**/*.tsx", "stories/**/*.tsx"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  {
    // Docs site templates embed escaped quotes inside HTML/JS example
    // strings on purpose; unescaping them is churn with no behaviour gain.
    files: ["**/apps/docs/src/site.mjs", "src/site.mjs"],
    rules: { "no-useless-escape": "off" },
  },
  {
    // Tests and stories are Node/browser harnesses, not shipped code.
    files: ["**/test/**/*.mjs", "**/stories/**/*.{ts,tsx}"],
    rules: { "no-console": "off" },
  },
);
