#!/usr/bin/env node
/**
 * steadyblocks CLI bin. Thin I/O shell over ./lib.js (pure logic, shared with
 * @steadyblocks/mcp). Commands: init, add <component...>, list.
 * The CLI never installs packages or edits your source — it writes
 * steadyblocks.json and prints the exact install/import/setup steps.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  SteadyblocksError,
  addToConfig,
  configFileName,
  defaultConfig,
  detectFramework,
  detectPackageManager,
  formatList,
  listComponents,
  parseConfig,
  planInit,
  planInstall,
  version,
  type AdapterFramework,
  type Framework,
  type PackageJsonLike,
  type ThemeMode,
  type SteadyblocksConfig,
} from "./lib.js";

export * from "./lib.js";

const usage = `Usage: steadyblocks <command> [options]

Commands:
  init                  Detect your framework, write ${configFileName}, print setup steps
  add <component...>    Print install/import steps for component(s) and record them in ${configFileName}
  list [--json]         List components and per-framework availability
  migrate               Not implemented yet (see docs/mcp.md migration_plan)

Options:
  --framework <react|vue|react-native>   Override framework detection
  --palette <name>                       Palette for init (default level; 4 curated, 12 deprecated/alias still accepted)
  --mode <light|dark|system>             Mode for init (system is React Native only)
  --force                                init: overwrite an existing ${configFileName}
  --cwd <dir>                            Project directory (default: current directory)
  --json                                 list: machine-readable output
  -h, --help                             Show this help
  -v, --version                          Show version

Examples:
  npx @steadyblocks/cli init
  npx @steadyblocks/cli add button
  npx @steadyblocks/cli add input card
  npx @steadyblocks/cli list`;

interface Flags {
  framework?: Framework;
  palette?: string;
  mode?: ThemeMode;
  force: boolean;
  json: boolean;
  cwd: string;
  positional: string[];
}

function parseFlags(args: string[]): Flags {
  const flags: Flags = { force: false, json: false, cwd: process.cwd(), positional: [] };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] as string;
    const take = (name: string): string => {
      const value = args[++i];
      if (!value) throw new SteadyblocksError("missing_flag_value", `${name} needs a value.`);
      return value;
    };
    if (arg === "--framework") flags.framework = take(arg) as Framework;
    else if (arg === "--palette") flags.palette = take(arg);
    else if (arg === "--mode") flags.mode = take(arg) as ThemeMode;
    else if (arg === "--cwd") flags.cwd = resolve(take(arg));
    else if (arg === "--force") flags.force = true;
    else if (arg === "--json") flags.json = true;
    else if (arg.startsWith("--")) throw new SteadyblocksError("unknown_flag", `Unknown option ${arg}.\n\n${usage}`);
    else flags.positional.push(arg);
  }
  return flags;
}

function readJsonFile(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    throw new SteadyblocksError("invalid_json", `Could not parse ${path}: ${(err as Error).message}`);
  }
}

function readPackageJson(cwd: string): PackageJsonLike | null {
  const path = join(cwd, "package.json");
  return existsSync(path) ? (readJsonFile(path) as PackageJsonLike) : null;
}

function readConfig(cwd: string): SteadyblocksConfig | null {
  const path = join(cwd, configFileName);
  return existsSync(path) ? parseConfig(readJsonFile(path)) : null;
}

function writeConfig(cwd: string, config: SteadyblocksConfig): void {
  writeFileSync(join(cwd, configFileName), `${JSON.stringify(config, null, 2)}\n`);
}

function resolveFramework(flags: Flags, config: SteadyblocksConfig | null): Framework {
  if (flags.framework) return flags.framework;
  if (config) return config.framework;
  const pkg = readPackageJson(flags.cwd);
  if (!pkg) {
    throw new SteadyblocksError(
      "no_package_json",
      `No package.json found in ${flags.cwd}. Run steadyblocks in your project root, or pass --framework <react|vue|react-native>.`,
    );
  }
  return detectFramework(pkg).framework;
}

function cmdInit(flags: Flags): void {
  const existing = readConfig(flags.cwd);
  if (existing && !flags.force) {
    throw new SteadyblocksError(
      "config_exists",
      `${configFileName} already exists (framework: ${existing.framework}, palette: ${existing.palette}, mode: ${existing.mode}, components: ${existing.components.join(", ") || "none"}). ` +
        `Re-run with --force to overwrite it, or use \`steadyblocks add <component>\`.`,
    );
  }
  const pkg = readPackageJson(flags.cwd);
  const detection = flags.framework ? null : pkg ? detectFramework(pkg) : null;
  const framework = resolveFramework(flags, null);
  const pm = detectPackageManager(readdirSync(flags.cwd));
  const plan = planInit({ framework, packageManager: pm, palette: flags.palette, mode: flags.mode });
  const config: SteadyblocksConfig = { ...plan.config, components: existing?.components ?? [] };
  writeConfig(flags.cwd, config);

  console.log(`Steadyblocks init — framework: ${plan.framework}${detection?.evidence.length ? ` (detected from ${detection.evidence.join(", ")})` : ""}`);
  if (detection?.note) console.log(`Note: ${detection.note}`);
  console.log(`Wrote ${configFileName}: ${JSON.stringify(config)}`);
  console.log(`\nNext steps:`);
  plan.steps.forEach((step, i) => console.log(`  ${i + 1}. ${step}`));
  console.log(`\n${plan.setupSnippet}`);
}

function cmdAdd(flags: Flags): void {
  if (!flags.positional.length) {
    throw new SteadyblocksError("missing_component", "Usage: steadyblocks add <component...>  (try `steadyblocks list`)");
  }
  let config = readConfig(flags.cwd);
  const framework = resolveFramework(flags, config) as AdapterFramework;
  const pm = detectPackageManager(readdirSync(flags.cwd));
  // Validate every component before writing anything, so a bad name in a
  // multi-add does not half-record the good ones.
  const plans = flags.positional.map((name) =>
    planInstall({
      component: name,
      framework,
      packageManager: pm,
      palette: config?.palette,
      mode: config?.mode,
    }),
  );
  const createdConfig = !config;
  config ??= defaultConfig(framework);
  const recorded: string[] = [];
  const already: string[] = [];
  for (const plan of plans) {
    const result = addToConfig(config, plan.component);
    config = result.config;
    (result.alreadyRecorded ? already : recorded).push(plan.component);
  }
  writeConfig(flags.cwd, config);

  for (const plan of plans) {
    console.log(`${plan.exportName} (${plan.framework})`);
    console.log(`  Install:  ${plan.installCommand}`);
    console.log(`  Import:   ${plan.importLine}`);
    for (const css of plan.cssImports) console.log(`  CSS:      ${css}`);
    if (plan.framework === "react-native") {
      console.log(`  Setup:    wrap your app root in SteadyblocksProvider once:`);
      console.log(plan.setupSnippet.split("\n").map((l) => `            ${l}`).join("\n"));
    }
    for (const note of plan.notes) console.log(`  Note:     ${note}`);
    console.log("");
  }
  if (createdConfig) {
    console.log(`Created ${configFileName} (no config found — run \`steadyblocks init\` to choose palette/mode).`);
  }
  if (recorded.length) console.log(`Recorded in ${configFileName}: ${recorded.join(", ")}`);
  if (already.length) console.log(`Already in ${configFileName}: ${already.join(", ")}`);
}

function cmdList(flags: Flags): void {
  if (flags.json) {
    console.log(JSON.stringify({ version, components: listComponents() }, null, 2));
  } else {
    console.log(formatList());
  }
}

export function main(argv: string[] = process.argv.slice(2)): number {
  const [command, ...rest] = argv;
  try {
    if (!command || command === "-h" || command === "--help" || command === "help") {
      console.log(usage);
      return command ? 0 : 1;
    }
    if (command === "-v" || command === "--version" || command === "version") {
      console.log(`steadyblocks ${version}`);
      return 0;
    }
    const flags = parseFlags(rest);
    switch (command) {
      case "init":
        cmdInit(flags);
        return 0;
      case "add":
        cmdAdd(flags);
        return 0;
      case "list":
        cmdList(flags);
        return 0;
      case "migrate":
        console.error(
          "steadyblocks: error: `steadyblocks migrate` is not implemented yet. " +
            "There is no migration engine in this release — see docs/mcp.md (migration_plan returns what exists today and the planned phases).",
        );
        return 1;
      default:
        console.error(`steadyblocks: error: unknown command "${command}".\n\n${usage}`);
        return 1;
    }
  } catch (err) {
    if (err instanceof SteadyblocksError) {
      console.error(`steadyblocks: error: ${err.message}`);
      return 1;
    }
    throw err;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  process.exitCode = main();
}
