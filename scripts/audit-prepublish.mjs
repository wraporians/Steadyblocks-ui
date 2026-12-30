#!/usr/bin/env node
/**
 * Steadyblocks pre-publish audit gate — zero dependencies, Node stdlib only.
 *
 * Audits every registry component for completeness and runs the documented
 * multi-phase release gate (see docs/release.md):
 *   1 typescript  2 security  3 quality (Sonar-style)  4 accessibility
 *   5 bundle      6 api       7 docs                   8 tests
 *   9 parity
 *
 * Each check is PASS / FAIL / WARN / SKIP with a reason. The process exits
 * non-zero when any unwaived FAIL exists. A FAIL can be waived explicitly
 * and visibly:  --waive lint-real  (repeatable; waivers are printed
 * in the report, never silent).
 *
 * This script is static: it does not run typecheck/tests/axe/Sonar. Those
 * commands are named in the phase details and in docs/release.md, and the
 * release gate is audit + those commands, not audit alone.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { checkComfortCss } from "./check-comfort-css.mjs";
import { buildReceipts } from "./generate-contrast-receipts.mjs";

export const TARGET_COMPONENTS = 67;

export const PHASES = [
  "typescript",
  "security",
  "quality",
  "accessibility",
  "bundle",
  "api",
  "docs",
  "tests",
  "parity",
];

/** Registry kebab name -> package-root export name (acronyms keep casing). */
export function exportName(componentName) {
  if (componentName === "input-otp") return "InputOTP";
  return componentName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function camelName(componentName) {
  const pascal = exportName(componentName);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function read(root, path) {
  const full = join(root, path);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
}

function readJson(root, path) {
  const text = read(root, path);
  return text ? JSON.parse(text) : null;
}

function listFiles(root, dir, extensions) {
  const full = join(root, dir);
  if (!existsSync(full)) return [];
  const out = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (!extensions || extensions.some((ext) => entry.name.endsWith(ext))) {
        out.push(relative(root, path));
      }
    }
  };
  walk(full);
  return out.sort();
}

function concatFiles(root, dir, extensions) {
  return listFiles(root, dir, extensions)
    .map((path) => read(root, path) ?? "")
    .join("\n");
}

function mentions(text, component) {
  if (!text) return false;
  const tokens = [
    component.name,
    exportName(component.name),
    camelName(component.name),
    `${camelName(component.name)}Spec`,
  ];
  return tokens.some((token) => text.includes(token));
}

// Total unminified dist JS budgets, scaled with the registry: at 66 of 66
// components the final batch (Chart/CodeBlock/DataTable/DatePicker/
// Questionnaire/Sidebar, incl. table/step/nav models in every adapter)
// measures core ~187 KB, react ~193 KB, vue ~278 KB and react-native
// ~233 KB after a full build, so the 60-component budgets (core 180 /
// react 180 / vue 260 / react-native 220) no longer fit a complete batch;
// core/react scale by the same +20 KB increment as previous batches
// (200/200), vue by +40 KB (300, its render-function adapter is the
// largest) and react-native by +30 KB (250). Per-component subpath
// imports + sideEffects:false keep consumer bundles tree-shaken; revisit
// at each batch, never silently. React raised 200 -> 210 KB on
// 2026-12-27: a11y focus-return + safeHref/safeTargetRel anchor wiring
// measured 200.2 KB; security/a11y code is not trimmed to fit a budget.
// Icon (67th, 2026-12-30): 200 stroke definitions measure core 248 KB,
// react 225 KB, vue 307 KB, react-native 271 KB unminified dist JS.
// Budgets raised to core 260 / react 235 / vue 320 / react-native 285 —
// consumer bundles stay tree-shaken (one icon ~6.6 KB, guarded by
// scripts/check-icon-bundle.mjs); dist size is the catalogue, not the cost.
const BUNDLE_BUDGETS_KB = {
  core: 260,
  tokens: 40,
  react: 235,
  vue: 320,
  "react-native": 285,
  cli: 160,
  mcp: 120,
};

export function auditRepo(root, options = {}) {
  const waivers = new Set(options.waivers ?? []);
  const phases = new Map(PHASES.map((name) => [name, []]));
  const check = (phase, id, status, message) => {
    let finalStatus = status;
    let finalMessage = message;
    if (status === "FAIL" && waivers.has(id)) {
      finalStatus = "WARN";
      finalMessage = `${message} [WAIVED via --waive ${id}]`;
    }
    phases.get(phase).push({ id, status: finalStatus, message: finalMessage });
  };
  const pass = (phase, id, message) => check(phase, id, "PASS", message);
  const fail = (phase, id, message) => check(phase, id, "FAIL", message);
  const warn = (phase, id, message) => check(phase, id, "WARN", message);
  const skip = (phase, id, message) => check(phase, id, "SKIP", message);

  const registry = readJson(root, "registry/registry.json");
  if (!registry) {
    fail("parity", "registry-present", "registry/registry.json is missing or unreadable.");
    return finish(root, phases, waivers, { components: 0 });
  }
  const components = registry.components ?? [];
  const packageNames = ["core", "tokens", "react", "vue", "react-native", "cli", "mcp"];
  const packages = Object.fromEntries(
    packageNames.map((name) => [name, readJson(root, `packages/${name}/package.json`)]),
  );

  /* ------------------------------ 1 typescript ----------------------------- */
  const tsconfig = read(root, "tsconfig.base.json") ?? "";
  if (/"strict"\s*:\s*true/.test(tsconfig)) {
    pass("typescript", "strict-mode", "tsconfig.base.json has strict: true.");
  } else {
    fail("typescript", "strict-mode", "tsconfig.base.json does not enable strict mode.");
  }
  const sourceFiles = [
    ...listFiles(root, "packages", [".ts", ".tsx"]).filter((p) => p.includes("/src/")),
    ...listFiles(root, "apps/docs/src", [".mjs"]),
    ...listFiles(root, "scripts", [".mjs"]),
  ];
  // The audit script itself contains the pattern strings it searches for.
  const sweepFiles = sourceFiles.filter((path) => path !== "scripts/audit-prepublish.mjs");
  const anyHits = [];
  for (const path of sweepFiles) {
    const text = read(root, path) ?? "";
    if (/@ts-ignore|@ts-expect-error|:\s*any\b|as\s+any\b|<any>/.test(text)) anyHits.push(path);
  }
  if (anyHits.length) {
    fail("typescript", "no-any-ts-ignore", `any/ts-ignore found in: ${anyHits.join(", ")}`);
  } else {
    pass("typescript", "no-any-ts-ignore", `No any/ts-ignore in ${sourceFiles.length} source files.`);
  }
  const missingTypecheck = packageNames.filter((name) => !packages[name]?.scripts?.typecheck);
  if (missingTypecheck.length) {
    fail("typescript", "typecheck-scripts", `Missing typecheck script: ${missingTypecheck.join(", ")}`);
  } else {
    warn(
      "typescript",
      "typecheck-command",
      "Static audit only: run `pnpm typecheck` (all packages, Storybooks, docs) as part of the gate; not executed by this script.",
    );
  }

  /* ------------------------------- 2 security ------------------------------ */
  const secretPatterns = [
    /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bghp_[A-Za-z0-9]{30,}\b/,
    /\bsk-[A-Za-z0-9]{20,}\b/,
    /(api[_-]?key|secret|password)\s*[:=]\s*["'][^"']{12,}["']/i,
  ];
  const secretHits = [];
  const xssHits = [];
  for (const path of sweepFiles) {
    const text = read(root, path) ?? "";
    if (secretPatterns.some((pattern) => pattern.test(text))) secretHits.push(path);
    if (/dangerouslySetInnerHTML|\.innerHTML\s*=|v-html|document\.write\(|\beval\(/.test(text)) {
      xssHits.push(path);
    }
  }
  if (secretHits.length) fail("security", "secret-scan", `Possible secrets in: ${secretHits.join(", ")}`);
  else pass("security", "secret-scan", "No secret patterns in source files.");
  if (xssHits.length) fail("security", "xss-sinks", `XSS sinks in: ${xssHits.join(", ")}`);
  else pass("security", "xss-sinks", "No dangerouslySetInnerHTML/innerHTML/v-html/eval sinks.");

  const installScripts = packageNames.filter((name) => {
    const scripts = packages[name]?.scripts ?? {};
    return ["preinstall", "install", "postinstall", "prepare"].some((key) => scripts[key]);
  });
  if (installScripts.length) {
    fail("security", "install-scripts", `Install lifecycle scripts present: ${installScripts.join(", ")}`);
  } else {
    pass("security", "install-scripts", "No preinstall/install/postinstall/prepare scripts in workspace packages.");
  }
  if (existsSync(join(root, "pnpm-lock.yaml"))) {
    pass("security", "lockfile-present", "pnpm-lock.yaml present; workspace installs must use --frozen-lockfile.");
  } else {
    fail("security", "lockfile-present", "pnpm-lock.yaml is missing.");
  }
  const externalRuntimeDeps = [];
  for (const name of packageNames) {
    for (const [dep, version] of Object.entries(packages[name]?.dependencies ?? {})) {
      if (!String(version).startsWith("workspace:")) externalRuntimeDeps.push(`${name}:${dep}`);
    }
  }
  if (externalRuntimeDeps.length) {
    warn("security", "runtime-dependencies", `Non-workspace runtime dependencies: ${externalRuntimeDeps.join(", ")}`);
  } else {
    pass("security", "runtime-dependencies", "Runtime dependencies are workspace-only (zero third-party runtime deps).");
  }
  skip(
    "security",
    "dependency-audit",
    "Dependency vulnerability audit not run (needs network/pnpm): run `pnpm audit` online before publish; offline result would be invented.",
  );
  const publishConfig = packageNames.filter(
    (name) =>
      packages[name]?.publishConfig?.access === "public" &&
      packages[name]?.publishConfig?.provenance === true,
  );
  if (publishConfig.length === packageNames.length) {
    pass(
      "security",
      "publish-config",
      "publishConfig access=public + provenance=true on all packages (provenance itself is generated by the CI publish job; see docs/release.md).",
    );
  } else {
    fail(
      "security",
      "publish-config",
      `publishConfig access=public + provenance=true missing on: ${packageNames.filter((name) => !publishConfig.includes(name)).join(", ")} (see docs/release.md).`,
    );
  }

  /* ------------------------------- 3 quality ------------------------------- */
  const lintPackages = [
    ...packageNames.map((name) => [`packages/${name}`, packages[name]]),
    ["apps/docs", readJson(root, "apps/docs/package.json")],
    ["apps/storybook-react", readJson(root, "apps/storybook-react/package.json")],
    ["apps/storybook-vue", readJson(root, "apps/storybook-vue/package.json")],
  ];
  const lintPlaceholders = lintPackages
    .filter(([, pkg]) => !pkg?.scripts?.lint?.includes("eslint"))
    .map(([path]) => path);
  const rootPackage = readJson(root, "package.json");
  const lintDeps = ["eslint", "@eslint/js", "typescript-eslint", "eslint-plugin-react-hooks"]
    .filter((dep) => !rootPackage?.devDependencies?.[dep]);
  const lintConfig = read(root, "eslint.config.mjs");
  const lintProblems = [
    ...(lintPlaceholders.length
      ? [`placeholder/missing ESLint lint script in: ${lintPlaceholders.join(", ")}`] : []),
    ...(lintDeps.length ? [`missing root devDependencies: ${lintDeps.join(", ")}`] : []),
    ...(!lintConfig ? ["eslint.config.mjs is missing"]
      : !lintConfig.includes("typescript-eslint") ? ["eslint.config.mjs does not use typescript-eslint"]
      : []),
  ];
  if (lintProblems.length) {
    fail(
      "quality",
      "lint-real",
      `Real ESLint is not wired: ${lintProblems.join("; ")}. ` +
        "Publish gate blocker: restore the flat config + per-package eslint scripts or waive explicitly with --waive lint-real.",
    );
  } else {
    pass(
      "quality",
      "lint-real",
      "Real ESLint wired: flat eslint.config.mjs (typescript-eslint + react-hooks), " +
        "eslint lint script in every workspace package. Run `pnpm lint` as part of the gate.",
    );
  }
  const todoHits = sweepFiles.filter((path) => /\b(TODO|FIXME|XXX)\b/.test(read(root, path) ?? ""));
  if (todoHits.length) fail("quality", "todo-fixme", `TODO/FIXME in: ${todoHits.join(", ")}`);
  else pass("quality", "todo-fixme", "No TODO/FIXME markers in source.");
  const longFiles = sourceFiles
    .filter((path) => !path.endsWith("registry.generated.ts"))
    .map((path) => [path, (read(root, path) ?? "").split("\n").length])
    .filter(([, lines]) => lines > 900);
  if (longFiles.length) {
    warn(
      "quality",
      "file-size-complexity",
      `Files over 900 lines (complexity/duplication review): ${longFiles.map(([p, n]) => `${p} (${n})`).join(", ")}`,
    );
  } else {
    pass("quality", "file-size-complexity", "No source file over 900 lines.");
  }
  skip(
    "quality",
    "sonarqube",
    "SonarQube not run (no server/token in repo): optional phase documented in docs/release.md; do not claim a Sonar pass without a run.",
  );

  /* ---------------------------- shared component data ---------------------- */
  const coreIndex = read(root, "packages/core/src/index.ts") ?? "";
  const reactIndex = read(root, "packages/react/src/index.tsx") ?? "";
  const vueIndex = read(root, "packages/vue/src/index.ts") ?? "";
  const rnIndex = read(root, "packages/react-native/src/index.tsx") ?? "";
  const adapterIndex = { react: reactIndex, vue: vueIndex, "react-native": rnIndex };
  const mcpTools = read(root, "packages/mcp/src/tools.ts") ?? "";
  const cliLib = read(root, "packages/cli/src/lib.ts") ?? "";
  const llms = read(root, "llms.txt") ?? "";
  const readme = read(root, "README.md") ?? "";
  const agents = read(root, "AGENTS.md") ?? "";
  const site = read(root, "apps/docs/src/site.mjs") ?? "";
  const registryGenerated = read(root, "packages/cli/src/registry.generated.ts") ?? "";
  const rnStories = concatFiles(root, "packages/react-native/stories", [".tsx", ".ts"]);
  const testTexts = {
    core: concatFiles(root, "packages/core/test", [".mjs"]),
    react: concatFiles(root, "packages/react/test", [".mjs"]),
    vue: concatFiles(root, "packages/vue/test", [".mjs"]),
    rn: concatFiles(root, "packages/react-native/test", [".mjs"]),
    cli: concatFiles(root, "packages/cli/test", [".mjs"]),
    mcp: concatFiles(root, "packages/mcp/test", [".mjs"]),
    docs: concatFiles(root, "apps/docs/test", [".mjs"]),
    tokens: concatFiles(root, "packages/tokens/test", [".mjs"]),
  };
  const checkSection = mcpTools.split("checkAccessibilityTool")[1] ?? "";

  for (const component of components) {
    const name = component.name;
    const exp = exportName(name);
    const specPath = `packages/core/src/${name}.ts`;
    const spec = read(root, specPath);

    // Parity: spec + core exports + adapter root exports + styles.
    if (!spec) fail("parity", `spec-${name}`, `${name}: missing core spec ${specPath}`);
    else if (!spec.includes(`name: "${name}"`)) fail("parity", `spec-${name}`, `${name}: spec name mismatch in ${specPath}`);
    if (!coreIndex.includes(`"./${name}.js"`)) fail("parity", `core-index-${name}`, `${name}: not exported from @steadyblocks/core root`);
    if (!packages.core?.exports?.[`./${name}`]) fail("parity", `core-export-${name}`, `${name}: missing @steadyblocks/core/${name} subpath export`);
    for (const [framework, pkg] of Object.entries(component.implementations ?? {})) {
      if (!adapterIndex[framework]?.includes(exp)) {
        fail("parity", `adapter-${framework}-${name}`, `${name}: ${exp} not exported from ${pkg} root`);
      }
    }
    for (const framework of ["react", "vue", "react-native"]) {
      if (!component.implementations?.[framework]) {
        warn(
          "parity",
          `adapter-missing-${framework}-${name}`,
          `${name}: no ${framework} implementation (documented not-yet, not a silent gap).`,
        );
      }
    }
    for (const style of component.styles ?? []) {
      const cssName = style.split("/").pop();
      if (!existsSync(join(root, "packages/tokens/src", cssName))) {
        fail("parity", `style-${name}-${cssName}`, `${name}: style ${style} has no file in packages/tokens/src`);
      }
      if (!packages.tokens?.exports?.[`./${cssName}`]) {
        fail("parity", `style-export-${name}-${cssName}`, `${name}: @steadyblocks/tokens/${cssName} not in tokens exports`);
      }
    }
    if (!registryGenerated.includes(`"${name}"`)) {
      fail("parity", `registry-generated-${name}`, `${name}: missing from CLI registry.generated.ts (run CLI build to sync)`);
    }

    // Accessibility: spec contract + MCP rule + CLI note.
    if (spec) {
      for (const field of ["states:", "aria:", "keyboard:", "agentRules:"]) {
        if (!spec.includes(field)) fail("accessibility", `spec-contract-${name}`, `${name}: spec missing ${field}`);
      }
      if (!spec.includes("@steadyblocks/react")) {
        fail("accessibility", `spec-agent-rules-${name}`, `${name}: agentRules missing package-root import`);
      }
    }
    if (!checkSection.includes(`"${name}"`) && !checkSection.includes(`'${name}'`)) {
      fail("accessibility", `mcp-a11y-rule-${name}`, `${name}: no check_accessibility rule in packages/mcp/src/tools.ts`);
    }
    if (!cliLib.includes(`${name}:`) && !cliLib.includes(`"${name}":`) && !cliLib.includes(`component.name === "${name}"`)) {
      fail("accessibility", `cli-note-${name}`, `${name}: no install note in packages/cli/src/lib.ts`);
    }

    // API: naming + sizes/variants declared in core when registry claims them.
    if (component.sizes?.length && spec && !spec.includes("Sizes")) {
      fail("api", `api-sizes-${name}`, `${name}: registry sizes but no *Sizes export in core spec`);
    }
    if (component.variants?.length && spec && !component.variants.every((variant) => spec.includes(variant))) {
      warn("api", `api-variants-${name}`, `${name}: registry variants not obviously mirrored in core spec`);
    }

    // Docs: component page + site DETAILS/DEMO + llms entry.
    const docPage = read(root, `docs/components/${name}.md`);
    if (!docPage) fail("docs", `doc-page-${name}`, `${name}: missing docs/components/${name}.md`);
    else if (!docPage.includes(exp)) fail("docs", `doc-page-${name}`, `${name}: docs page does not mention ${exp}`);
    if (!site.includes(`${name}: {`) && !site.includes(`"${name}": {`)) {
      fail("docs", `site-details-${name}`, `${name}: missing DETAILS entry in apps/docs/src/site.mjs`);
    }
    if (!site.includes(`${name}:`) && !site.includes(`"${name}":`)) {
      fail("docs", `site-demo-${name}`, `${name}: missing demo in apps/docs/src/site.mjs`);
    }
    if (!llms.includes(exp)) fail("docs", `llms-${name}`, `${name}: ${exp} missing from llms.txt`);

    // Tests + stories presence.
    for (const area of ["core", "react", "vue"]) {
      if (!mentions(testTexts[area], component)) {
        fail("tests", `test-${area}-${name}`, `${name}: no ${area} test mention`);
      }
    }
    if (!existsSync(join(root, `packages/react/stories/${name}.stories.tsx`))) {
      fail("tests", `story-react-${name}`, `${name}: missing React story`);
    }
    if (!existsSync(join(root, `packages/vue/stories/${name}.stories.ts`))) {
      fail("tests", `story-vue-${name}`, `${name}: missing Vue story`);
    }
    if (component.implementations?.["react-native"] && !mentions(rnStories, component)) {
      fail("tests", `story-rn-${name}`, `${name}: no React Native story mention`);
    }
  }
  pass(
    "parity",
    "component-parity-summary",
    `${components.length} registry components checked for spec/adapter/style/registry parity (failures above, if any).`,
  );
  if (components.length < TARGET_COMPONENTS) {
    warn(
      "parity",
      "registry-target",
      `${components.length} of ${TARGET_COMPONENTS} target components implemented; ${TARGET_COMPONENTS - components.length} planned/not-yet. Publish must not claim the full set.`,
    );
  }
  warn(
    "parity",
    "planned-adapters",
    "Svelte/Angular/Solid adapters are detected but not implemented and must stay documented as not-yet.",
  );

  /* ---------------------------- 4 accessibility ---------------------------- */
  pass(
    "accessibility",
    "component-a11y-summary",
    `${components.length} components checked for spec contract, MCP check_accessibility rule and CLI install note (failures above, if any).`,
  );
  const tokensTest = testTexts.tokens;
  if (/contrast|WCAG|4\.5/i.test(tokensTest)) {
    pass("accessibility", "contrast-tokens", "Token contrast (WCAG AA) is covered by tokens package tests.");
  } else {
    fail("accessibility", "contrast-tokens", "No contrast/WCAG coverage found in tokens tests.");
  }
  const comfort = checkComfortCss(root);
  if (comfort.ok) {
    pass("accessibility", "comfort-css-wiring", `Component CSS consumes comfort tokens (control-height ${comfort.counts["--sb-control-height"]} uses, space ${comfort.counts["--sb-space-* (total)"]} uses); no hard-coded radius/height/duration (scripts/check-comfort-css.mjs).`);
  } else {
    fail("accessibility", "comfort-css-wiring", `Comfort CSS gate: ${comfort.violations.slice(0, 3).join("; ")}${comfort.violations.length > 3 ? ` (+${comfort.violations.length - 3} more)` : ""}`);
  }
  const receipts = buildReceipts(root);
  const receiptsFile = read(root, "docs/contrast-receipts.md");
  if (!receipts.failures.length && receiptsFile === receipts.markdown) {
    pass("accessibility", "contrast-receipts", "docs/contrast-receipts.md matches tokens.css and curated palettes clear AA (scripts/generate-contrast-receipts.mjs --check).");
  } else {
    fail("accessibility", "contrast-receipts", receipts.failures.length ? receipts.failures.join("; ") : "docs/contrast-receipts.md is stale — run node scripts/generate-contrast-receipts.mjs");
  }
  skip(
    "accessibility",
    "axe-keyboard-manual",
    "axe/browser keyboard + VoiceOver/TalkBack checks not run by this static audit: run Storybook + axe and device checks before publish (docs/release.md).",
  );

  /* -------------------------------- 5 bundle ------------------------------- */
  for (const name of ["core", "tokens", "react", "vue", "react-native"]) {
    if (packages[name]?.sideEffects === undefined) {
      warn("bundle", `side-effects-${name}`, `@steadyblocks/${name}: no sideEffects field; tree-shaking is undeclared.`);
    } else {
      pass("bundle", `side-effects-${name}`, `@steadyblocks/${name}: sideEffects declared (${JSON.stringify(packages[name].sideEffects)}).`);
    }
  }
  let measured = 0;
  for (const [name, budgetKb] of Object.entries(BUNDLE_BUDGETS_KB)) {
    const dist = join(root, "packages", name, "dist");
    if (!existsSync(dist)) continue;
    measured += 1;
    let bytes = 0;
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".js")) bytes += statSync(path).size;
      }
    };
    walk(dist);
    const kb = Math.round(bytes / 102.4) / 10;
    if (kb > budgetKb) {
      fail("bundle", `bundle-size-${name}`, `@steadyblocks/${name} dist JS ${kb} KB exceeds budget ${budgetKb} KB.`);
    } else {
      pass("bundle", `bundle-size-${name}`, `@steadyblocks/${name} dist JS ${kb} KB within budget ${budgetKb} KB.`);
    }
  }
  if (!measured) {
    warn("bundle", "bundle-size", "No dist/ builds found; run `pnpm build` before the audit to measure bundle sizes.");
  }

  /* --------------------------------- 6 api --------------------------------- */
  const stateful = ["accordion", "collapsible", "tabs", "toggle", "popover", "tooltip", "hover-card", "sheet", "drawer", "input-otp", "native-select", "slider", "radio-group", "checkbox", "switch", "dropdown-menu", "select", "pagination", "alert-dialog", "context-menu", "navigation-menu", "toggle-group", "trace", "message-scroller", "toast"];
  for (const name of stateful) {
    const docPage = read(root, `docs/components/${name}.md`) ?? "";
    if (!/controlled|v-model|defaultValue|defaultOpen|defaultChecked|defaultPressed|defaultExpandedIds|onOpenChange|onPageChange/i.test(docPage)) {
      warn("api", `api-controlled-${name}`, `${name}: docs do not mention controlled/uncontrolled usage.`);
    }
  }
  pass("api", "api-naming", "Export naming checked per component (kebab registry -> PascalCase, input-otp -> InputOTP); package-root imports required by specs.");

  /* --------------------------------- 7 docs -------------------------------- */
  const countText = `${components.length} of ${TARGET_COMPONENTS}`;
  for (const [label, text] of [["README.md", readme], ["llms.txt", llms], ["AGENTS.md", agents], ["apps/docs/src/site.mjs", site]]) {
    if (text.includes(countText)) pass("docs", `count-${label}`, `${label} states ${countText}.`);
    else fail("docs", `count-${label}`, `${label} does not state "${countText}" (counts drift).`);
  }
  const placeholderHits = [];
  for (const path of ["README.md", "llms.txt", "AGENTS.md", ...listFiles(root, "docs", [".md"])]) {
    const text = read(root, path) ?? "";
    if (/\bTODO\b|\bFIXME\b|lorem ipsum/i.test(text)) placeholderHits.push(path);
  }
  if (placeholderHits.length) fail("docs", "docs-placeholder", `Placeholder/TODO text in: ${placeholderHits.join(", ")}`);
  else pass("docs", "docs-placeholder", "No TODO/FIXME/lorem placeholder text in docs.");

  /* --------------------------------- 8 tests ------------------------------- */
  // Coverage is measured by c8 over the built dist JS the tests actually
  // import (plus docs/scripts .mjs), with --all so unloaded files count as
  // uncovered instead of vanishing from the report. This audit only checks
  // the wiring statically; it does not execute coverage.
  const c8Config = readJson(root, ".c8rc.json");
  const coverageProblems = [
    ...(!rootPackage?.devDependencies?.c8 ? ["c8 is not a root devDependency"] : []),
    ...(!rootPackage?.scripts?.["test:coverage"]?.includes("c8")
      ? ["root test:coverage script does not run c8"] : []),
    ...(!c8Config ? [".c8rc.json is missing"]
      : [
          ...(c8Config.all === true ? [] : [".c8rc.json does not set all: true (unloaded files would be hidden)"]),
          ...(c8Config["check-coverage"] === true ? [] : [".c8rc.json does not set check-coverage: true"]),
          ...(["lines", "statements", "branches", "functions"]
            .filter((metric) => typeof c8Config[metric] !== "number" || c8Config[metric] <= 0)
            .map((metric) => `.c8rc.json has no positive ${metric} threshold`)),
        ]),
  ];
  if (coverageProblems.length) {
    warn(
      "tests",
      "coverage",
      `Coverage tooling/threshold not fully configured: ${coverageProblems.join("; ")}. ` +
        "Honest gap — restore c8 + .c8rc.json thresholds before claiming a coverage gate. Run `pnpm test` as part of the gate.",
    );
  } else {
    pass(
      "tests",
      "coverage",
      "Coverage wired: c8 (all: true, check-coverage) over packages/*/dist JS + docs/scripts .mjs, " +
        `thresholds lines ${c8Config.lines} / statements ${c8Config.statements} / branches ${c8Config.branches} / functions ${c8Config.functions} ` +
        "(ratchet floors from the measured baseline; raise them as coverage improves). " +
        "Run `pnpm test:coverage` as part of the gate; this audit checks wiring only, it does not execute coverage.",
    );
  }
  pass(
    "tests",
    "test-presence-summary",
    "Per-component core/React/Vue test + React/Vue/RN story presence checked above (failures listed per component).",
  );

  /* ------------------------------ versions --------------------------------- */
  const versions = packageNames.map((name) => packages[name]?.version);
  if (versions.every((version) => version === registry.version)) {
    pass("api", "version-consistency", `All package versions match registry version ${registry.version}.`);
  } else {
    fail(
      "api",
      "version-consistency",
      `Version mismatch: registry ${registry.version}, packages ${packageNames.map((n, i) => `${n}@${versions[i]}`).join(", ")}`,
    );
  }

  return finish(root, phases, waivers, {
    components: components.length,
    target: TARGET_COMPONENTS,
    version: registry.version,
  });
}

function phaseStatus(checks) {
  if (checks.some((c) => c.status === "FAIL")) return "FAIL";
  if (checks.some((c) => c.status === "WARN")) return "WARN";
  if (checks.length && checks.every((c) => c.status === "SKIP")) return "SKIP";
  if (checks.some((c) => c.status === "SKIP")) return "WARN";
  return "PASS";
}

function finish(root, phases, waivers, summary) {
  const phaseList = PHASES.map((name) => ({
    name,
    status: phaseStatus(phases.get(name)),
    checks: phases.get(name),
  }));
  const failures = phaseList.flatMap((phase) =>
    phase.checks.filter((c) => c.status === "FAIL").map((c) => ({ phase: phase.name, ...c })),
  );
  return {
    root,
    ok: failures.length === 0,
    waivers: [...waivers],
    summary,
    phases: phaseList,
    failures,
  };
}

export function formatReport(report, onlyPhase) {
  const lines = [
    `Steadyblocks pre-publish audit — ${report.summary.components ?? "?"} of ${report.summary.target ?? TARGET_COMPONENTS} components, version ${report.summary.version ?? "?"}`,
    report.waivers.length ? `Waivers: ${report.waivers.join(", ")}` : "Waivers: none",
    "",
  ];
  for (const phase of report.phases) {
    if (onlyPhase && phase.name !== onlyPhase) continue;
    lines.push(`[${phase.status}] ${phase.name}`);
    for (const check of phase.checks) {
      if (check.status === "PASS" && phase.checks.length > 12) continue;
      lines.push(`  ${check.status} ${check.id}: ${check.message}`);
    }
    const passes = phase.checks.filter((c) => c.status === "PASS").length;
    if (phase.checks.length > 12 && passes) lines.push(`  PASS (${passes} passing checks summarised)`);
  }
  lines.push("");
  if (onlyPhase) {
    const phase = report.phases.find((entry) => entry.name === onlyPhase);
    lines.push(
      `Phase ${onlyPhase}: ${phase?.status ?? "UNKNOWN"} (exit code reflects this phase only; full audit ${report.ok ? "passes" : `fails: ${report.failures.map((f) => f.id).join(", ")}`}).`,
    );
  } else {
    lines.push(
      report.ok
        ? "AUDIT PASS (warnings/skips above still apply; run the full gate in docs/release.md)."
        : `AUDIT FAIL — ${report.failures.length} unwaived failure(s): ${report.failures.map((f) => f.id).join(", ")}`,
    );
  }
  return lines.join("\n");
}

function parseArgs(argv) {
  const args = { waivers: [], json: false, phase: undefined, root: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") args.json = true;
    else if (arg === "--waive") args.waivers.push(argv[++i]);
    else if (arg.startsWith("--waive=")) args.waivers.push(arg.slice("--waive=".length));
    else if (arg === "--phase") args.phase = argv[++i];
    else if (arg.startsWith("--phase=")) args.phase = arg.slice("--phase=".length);
    else if (arg === "--root") args.root = argv[++i];
    else if (arg === "--help" || arg === "-h") args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (args.phase && !PHASES.includes(args.phase)) {
    throw new Error(`Unknown phase "${args.phase}". Phases: ${PHASES.join(", ")}`);
  }
  return args;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      console.log("Usage: node scripts/audit-prepublish.mjs [--phase <name>] [--waive <check-id>] [--json] [--root <path>]");
      console.log(`Phases: ${PHASES.join(", ")}`);
    } else {
      const root = args.root ?? join(dirname(fileURLToPath(import.meta.url)), "..");
      const report = auditRepo(root, { waivers: args.waivers });
      if (args.json) console.log(JSON.stringify(report, null, 2));
      else console.log(formatReport(report, args.phase));
      const phaseFailed = args.phase
        ? report.phases.find((p) => p.name === args.phase)?.status === "FAIL"
        : !report.ok;
      process.exitCode = phaseFailed ? 1 : 0;
    }
  } catch (error) {
    console.error(`audit-prepublish: ${error.message}`);
    process.exitCode = 2;
  }
}
