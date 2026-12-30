#!/usr/bin/env node
/**
 * Steadyblocks release script — zero dependencies, Node stdlib only.
 *
 * There is no changesets setup in this repo and every package shares one
 * version (registry/registry.json + packages/*\/package.json, all 0.0.0
 * pre-release), so releases bump that single version everywhere together.
 *
 * Default is DRY-RUN: prints the exact plan (old -> new versions, files,
 * tag name, changelog draft) and changes nothing.
 *
 *   node scripts/release.mjs --bump minor            # dry-run (default)
 *   node scripts/release.mjs --bump patch --dry-run  # explicit dry-run
 *   node scripts/release.mjs --bump major --execute  # real release commit+tag
 *
 * A real run is an explicit maintainer step. It requires: `pnpm audit`
 * (dependency advisories, online, no waiver) and the pre-publish audit
 * passing (scripts/audit-prepublish.mjs, waivers must be passed through
 * explicitly), a clean git tree, the main branch, and a free tag. It
 * writes versions + CHANGELOG.md + docs/releases/<version>.md, commits
 * them, and creates an annotated tag v<version>. It never publishes to
 * npm and never pushes — publishing/tagging/pushing stay manual.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { auditRepo, formatReport, TARGET_COMPONENTS } from "./audit-prepublish.mjs";

export const PACKAGE_DIRS = ["core", "tokens", "react", "vue", "react-native", "cli", "mcp"];
export const APP_DIRS = ["docs", "site", "storybook-react", "storybook-vue"];
export const GENERATED_REGISTRY = "packages/cli/src/registry.generated.ts";
export const BUMPS = ["major", "minor", "patch"];

export function bumpVersion(version, bump) {
  if (!BUMPS.includes(bump)) {
    throw new Error(`Unknown bump "${bump}". Use major, minor or patch.`);
  }
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(version).trim());
  if (!match) throw new Error(`Version "${version}" is not plain semver (x.y.z); refusing to bump.`);
  const [major, minor, patch] = match.slice(1).map(Number);
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

function readJson(root, path) {
  return JSON.parse(readFileSync(join(root, path), "utf8"));
}

function git(root, args, { allowFail = false } = {}) {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (error) {
    if (allowFail) return null;
    throw new Error(`git ${args.join(" ")} failed: ${error.stderr?.toString().trim() || error.message}`);
  }
}

export function gitState(root) {
  const inside = git(root, ["rev-parse", "--is-inside-work-tree"], { allowFail: true });
  if (inside !== "true") return { isRepo: false, branch: null, clean: false, lastTag: null, commits: [] };
  const branch = git(root, ["rev-parse", "--abbrev-ref", "HEAD"], { allowFail: true });
  const status = git(root, ["status", "--porcelain"], { allowFail: true }) ?? "";
  const lastTag = git(root, ["describe", "--tags", "--abbrev=0"], { allowFail: true });
  const range = lastTag ? `${lastTag}..HEAD` : "HEAD";
  const log = git(root, ["log", "--pretty=format:%s", range], { allowFail: true }) ?? "";
  return {
    isRepo: true,
    branch,
    clean: status.length === 0,
    status,
    lastTag: lastTag || null,
    commits: log ? log.split("\n").filter(Boolean) : [],
  };
}

export function consumeUnreleased(changelog) {
  return (changelog ?? "").replace(/^## Unreleased\n[\s\S]*?(?=^## |$(?![\s\S]))/m, "");
}

export function extractUnreleased(changelog) {
  const match = /^## Unreleased\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(changelog ?? "");
  return match ? match[1].trim() : "";
}

export function changelogEntry({ version, date, components, target, commits, unreleased }) {
  const lines = [
    `## v${version} — ${date}`,
    "",
    `- Registry: ${components} of ${target} components implemented (React, Vue and React Native).`,
    "- Publishing is an explicit maintainer step; this entry does not claim a publish.",
  ];
  if (unreleased) lines.push("", "### Changes", "", unreleased);
  if (commits?.length) {
    lines.push("", "### Commits since last tag", "");
    for (const commit of commits) lines.push(`- ${commit}`);
  } else {
    lines.push("", "### Commits since last tag", "", "- (none recorded — first tag or no git history available at generation time)");
  }
  lines.push("");
  return lines.join("\n");
}

export function buildReleasePlan(root, { bump = "minor", date, noTag = false } = {}) {
  const registry = readJson(root, "registry/registry.json");
  const currentVersion = registry.version;
  const versions = PACKAGE_DIRS.map((name) => ({
    name,
    path: `packages/${name}/package.json`,
    version: readJson(root, `packages/${name}/package.json`).version,
  }));
  const appVersions = APP_DIRS.map((name) => ({
    name, path: `apps/${name}/package.json`,
    version: readJson(root, `apps/${name}/package.json`).version,
  }));
  const generated = readFileSync(join(root, GENERATED_REGISTRY), "utf8");
  const generatedVersion = /"version":\s*"([^"]+)"/.exec(generated)?.[1];
  const mismatched = [...versions, ...appVersions].filter((entry) => entry.version !== currentVersion);
  if (generatedVersion !== currentVersion) {
    throw new Error(`Version mismatch: registry is ${currentVersion} but generated CLI registry is ${generatedVersion ?? "missing"}. Regenerate it before releasing.`);
  }
  if (mismatched.length) {
    throw new Error(
      `Version mismatch: registry is ${currentVersion} but ${mismatched.map((m) => `${m.name}@${m.version}`).join(", ")}. ` +
        "Fix versions to one shared version before releasing.",
    );
  }
  const nextVersion = bumpVersion(currentVersion, bump);
  const releaseDate = date ?? new Date().toISOString().slice(0, 10);
  const state = gitState(root);
  const changelog = existsSync(join(root, "CHANGELOG.md")) ? readFileSync(join(root, "CHANGELOG.md"), "utf8") : "";
  const unreleased = extractUnreleased(changelog);
  const files = [
    ...versions.map((entry) => entry.path),
    ...appVersions.map((entry) => entry.path),
    GENERATED_REGISTRY,
    "registry/registry.json",
    "CHANGELOG.md",
    `docs/releases/${nextVersion}.md`,
  ];
  const entry = changelogEntry({
    version: nextVersion,
    date: releaseDate,
    components: registry.components.length,
    target: TARGET_COMPONENTS,
    commits: state.lastTag ? state.commits : [], unreleased,
  });
  return {
    bump,
    currentVersion,
    nextVersion,
    tag: `v${nextVersion}`,
    date: releaseDate,
    components: registry.components.length,
    target: TARGET_COMPONENTS,
    versions, appVersions, unreleased,
    files,
    changelogEntry: entry,
    releaseDoc: [
      `# Steadyblocks v${nextVersion}`,
      "",
      noTag
        ? `Prepared: ${releaseDate} (version bump only; no tag created, nothing published. Tagging and publishing are manual steps after merge).`
        : `Released: ${releaseDate} (tag \`v${nextVersion}\`, created locally by scripts/release.mjs; not pushed or published automatically).`,
      "",
      entry,
      "## Gates",
      "",
      "- Dependency audit (`pnpm audit`) passed with no advisories — mandatory, no waiver.",
      "- Pre-publish audit (`pnpm audit:prepublish`) passed, or waivers are recorded in the release commit message.",
      "- `pnpm typecheck`, `pnpm test`, Storybook builds and docs build passed (see docs/release.md).",
      "- Publishing to npm and pushing the tag are explicit manual maintainer steps.",
      "",
    ].join("\n"),
    git: state,
  };
}

export function formatPlan(plan, { dryRun, noTag = false }) {
  const lines = [
    `Steadyblocks release plan (${dryRun ? "DRY-RUN — nothing will change" : "EXECUTE"})`,
    `Bump: ${plan.bump}  ${plan.currentVersion} -> ${plan.nextVersion}  tag: ${plan.tag}`,
    `Registry: ${plan.components} of ${plan.target} components`,
    plan.git.isRepo
      ? `Git: branch ${plan.git.branch}, ${plan.git.clean ? "clean" : "DIRTY"}, last tag ${plan.git.lastTag ?? "(none)"}, ${plan.git.commits.length} commit(s) since`
      : "Git: not a git repository here (real run would refuse; dry-run still shows the plan)",
    "",
    "Files that would change:",
    ...plan.files.map((file) => `  - ${file}`),
    "",
    "Version changes:",
    ...plan.versions.map((entry) => `  - @steadyblocks/${entry.name}: ${entry.version} -> ${plan.nextVersion}`),
    `  - registry: ${plan.currentVersion} -> ${plan.nextVersion}`,
    "",
    "Changelog draft (CHANGELOG.md + docs/releases/" + plan.nextVersion + ".md):",
    "",
    plan.changelogEntry,
    dryRun
      ? "Dry-run only: no files written, no commit, no tag, no publish. Re-run with --execute to release (explicit maintainer step)."
      : noTag
        ? "Executing: writing files and committing the bump only. No tag, no publish, no push."
        : "Executing: writing files, committing, and creating the annotated tag locally. No publish, no push.",
  ];
  return lines.join("\n");
}

function writeVersion(root, path, nextVersion) {
  const full = join(root, path);
  const data = JSON.parse(readFileSync(full, "utf8"));
  data.version = nextVersion;
  writeFileSync(full, `${JSON.stringify(data, null, 2)}\n`);
}

export function runDependencyAudit(root) {
  try {
    execFileSync("pnpm", ["audit"], { cwd: root, encoding: "utf8", stdio: "inherit" });
  } catch {
    throw new Error(
      "Dependency audit (`pnpm audit`) failed; refusing to release. " +
        "Fix every advisory (update or override the vulnerable dependency, regenerate pnpm-lock.yaml) " +
        "and re-run. This gate has no waiver: it is what stopped the v0.2.0 tag publish (minimatch GHSA-p9q2-3w37-w9wr).",
    );
  }
}

export function executeRelease(root, plan, { waivers = [], noTag = false, dependencyAudit = runDependencyAudit } = {}) {
  dependencyAudit(root);
  const report = auditRepo(root, { waivers });
  if (!report.ok) {
    throw new Error(
      `Pre-publish audit failed; refusing to release.\n${formatReport(report)}\n` +
        "Fix the failures or pass explicit waivers (--waive <check-id>).",
    );
  }
  const state = gitState(root);
  if (!state.isRepo) throw new Error("Not a git repository; refusing to release.");
  if (!noTag && state.branch !== "main") {
    throw new Error(`Release must run on main (current branch: ${state.branch}); refusing.`);
  }
  if (!state.clean) {
    throw new Error(`Working tree is dirty; refusing to release.\n${state.status}`);
  }
  if (!noTag) {
    const existingTag = git(root, ["tag", "--list", plan.tag], { allowFail: true });
    if (existingTag) throw new Error(`Tag ${plan.tag} already exists; refusing.`);
  }

  if (!plan.unreleased) throw new Error("CHANGELOG.md Unreleased section is empty; refusing to release with no recorded changes.");
  for (const entry of [...plan.versions, ...plan.appVersions]) writeVersion(root, entry.path, plan.nextVersion);
  writeVersion(root, "registry/registry.json", plan.nextVersion);
  const generatedPath = join(root, GENERATED_REGISTRY);
  writeFileSync(generatedPath, readFileSync(generatedPath, "utf8").replace(`"version": "${plan.currentVersion}"`, `"version": "${plan.nextVersion}"`));

  const changelogPath = join(root, "CHANGELOG.md");
  const existing = existsSync(changelogPath) ? readFileSync(changelogPath, "utf8") : "# Changelog\n\n";
  const header = "# Changelog\n\n";
  const body = existing.startsWith(header) ? existing.slice(header.length) : existing;
  const rest = consumeUnreleased(body);
  writeFileSync(changelogPath, `${header}## Unreleased\n\n${plan.changelogEntry}\n${rest}`);

  mkdirSync(join(root, "docs/releases"), { recursive: true });
  writeFileSync(join(root, `docs/releases/${plan.nextVersion}.md`), plan.releaseDoc);

  git(root, ["add", ...plan.files]);
  const waiverNote = waivers.length ? ` Audit waivers: ${waivers.join(", ")}.` : "";
  git(root, ["commit", "-m", `chore(release): v${plan.nextVersion}${waiverNote}`]);
  if (!noTag) git(root, ["tag", "-a", plan.tag, "-m", `Steadyblocks v${plan.nextVersion}`]);
  return { tag: noTag ? null : plan.tag, version: plan.nextVersion };
}

export function parseArgs(argv) {
  const args = { bump: undefined, dryRun: true, execute: false, waivers: [], root: undefined, help: false, noTag: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--bump") args.bump = argv[++i];
    else if (arg.startsWith("--bump=")) args.bump = arg.slice("--bump=".length);
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--execute" || arg === "--yes") { args.execute = true; args.dryRun = false; }
    else if (arg === "--waive") args.waivers.push(argv[++i]);
    else if (arg.startsWith("--waive=")) args.waivers.push(arg.slice("--waive=".length));
    else if (arg === "--root") args.root = argv[++i];
    else if (arg === "--no-tag") args.noTag = true;
    else if (arg === "--help" || arg === "-h") args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (args.bump !== undefined && !BUMPS.includes(args.bump)) {
    throw new Error(`Unknown bump "${args.bump}". Use major, minor or patch.`);
  }
  if (args.execute && !args.bump) {
    throw new Error("A real release needs an explicit --bump major|minor|patch (dry-run defaults to minor).");
  }
  return args;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      console.log("Usage: node scripts/release.mjs [--bump major|minor|patch] [--dry-run|--execute] [--no-tag] [--waive <check-id>]");
      console.log("Default is dry-run: prints the plan and changes nothing. --execute commits + tags locally; never publishes or pushes.");
    } else {
      const root = args.root ?? join(dirname(fileURLToPath(import.meta.url)), "..");
      const plan = buildReleasePlan(root, { bump: args.bump ?? "minor", noTag: args.noTag });
      console.log(formatPlan(plan, { dryRun: !args.execute, noTag: args.noTag }));
      if (args.execute) {
        const result = executeRelease(root, plan, { waivers: args.waivers, noTag: args.noTag });
        console.log(result.tag
          ? `\nReleased locally: ${result.tag}. Not published, not pushed — those are explicit maintainer steps.`
          : `\nVersion bump prepared: v${result.version}. No tag created, not published, not pushed.`);
      }
    }
  } catch (error) {
    console.error(`release: ${error.message}`);
    process.exitCode = 1;
  }
}
