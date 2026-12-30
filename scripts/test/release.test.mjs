import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  APP_DIRS, PACKAGE_DIRS, buildReleasePlan, consumeUnreleased, extractUnreleased, bumpVersion, changelogEntry, executeRelease, formatPlan, parseArgs,
} from "../release.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("bumpVersion does plain semver math and refuses junk", () => {
  assert.equal(bumpVersion("0.0.0", "patch"), "0.0.1");
  assert.equal(bumpVersion("0.0.0", "minor"), "0.1.0");
  assert.equal(bumpVersion("0.0.0", "major"), "1.0.0");
  assert.equal(bumpVersion("1.2.3", "patch"), "1.2.4");
  assert.equal(bumpVersion("1.2.3", "minor"), "1.3.0");
  assert.equal(bumpVersion("1.2.3", "major"), "2.0.0");
  assert.throws(() => bumpVersion("1.2", "minor"), /not plain semver/);
  assert.throws(() => bumpVersion("1.2.3", "huge"), /Unknown bump/);
});

test("changelogEntry carries version, registry count and commits", () => {
  const entry = changelogEntry({
    version: "0.1.0", date: "2026-12-21", components: 40, target: 66,
    commits: ["feat: advanced form primitives"],
  });
  assert.match(entry, /## v0\.1\.0 — 2026-12-21/);
  assert.match(entry, /40 of 66/);
  assert.match(entry, /feat: advanced form primitives/);
  assert.match(entry, /does not claim a publish/);
});

test("parseArgs defaults to dry-run and requires explicit bump to execute", () => {
  assert.deepEqual(parseArgs([]), { bump: undefined, dryRun: true, execute: false, waivers: [], root: undefined, help: false, noTag: false });
  assert.equal(parseArgs(["--bump", "minor"]).dryRun, true);
  assert.equal(parseArgs(["--bump=patch", "--dry-run"]).bump, "patch");
  assert.throws(() => parseArgs(["--execute"]), /explicit --bump/);
  assert.throws(() => parseArgs(["--bump", "huge"]), /Unknown bump/);
});

test("release plan covers every package, registry, changelog and tag", () => {
  const plan = buildReleasePlan(root, { bump: "minor", date: "2026-12-21" });
  const registry = JSON.parse(readFileSync(join(root, "registry/registry.json"), "utf8"));
  assert.equal(plan.currentVersion, registry.version);
  assert.equal(plan.nextVersion, bumpVersion(registry.version, "minor"));
  assert.equal(plan.tag, `v${plan.nextVersion}`);
  assert.equal(plan.components, 67);
  for (const name of PACKAGE_DIRS) {
    assert.ok(plan.files.includes(`packages/${name}/package.json`), name);
  }
  assert.ok(plan.files.includes("registry/registry.json"));
  assert.ok(plan.files.includes("packages/cli/src/registry.generated.ts"));
  for (const name of APP_DIRS) assert.ok(plan.files.includes(`apps/${name}/package.json`), name);
  assert.equal(typeof plan.unreleased, "string");
  assert.ok(plan.files.includes("CHANGELOG.md"));
  assert.ok(plan.files.includes(`docs/releases/${plan.nextVersion}.md`));
  const text = formatPlan(plan, { dryRun: true });
  assert.match(text, /DRY-RUN — nothing will change/);
  assert.ok(text.includes(`${plan.currentVersion} -> ${plan.nextVersion}`));
  assert.match(text, /never publishes|no publish/i);
});

test("dry-run CLI leaves the tree unchanged", () => {
  const dir = mkdtempSync(join(tmpdir(), "steadyblocks-release-"));
  mkdirSync(join(dir, "registry"), { recursive: true });
  writeFileSync(join(dir, "registry/registry.json"), JSON.stringify({ version: "0.0.0", components: [] }));
  for (const name of PACKAGE_DIRS) {
    mkdirSync(join(dir, "packages", name), { recursive: true });
    writeFileSync(join(dir, "packages", name, "package.json"), JSON.stringify({ name: `@steadyblocks/${name}`, version: "0.0.0" }));
  }
  for (const name of APP_DIRS) {
    mkdirSync(join(dir, "apps", name), { recursive: true });
    writeFileSync(join(dir, "apps", name, "package.json"), JSON.stringify({ name, version: "0.0.0" }));
  }
  mkdirSync(join(dir, "packages/cli/src"), { recursive: true });
  writeFileSync(join(dir, "packages/cli/src/registry.generated.ts"), 'export const registry = { "version": "0.0.0" };');
  writeFileSync(join(dir, "CHANGELOG.md"), "# Changelog\n\n## Unreleased\n\n- A change.\n\n## v0.0.0\n");
  const before = PACKAGE_DIRS.map((name) => readFileSync(join(dir, "packages", name, "package.json"), "utf8"));
  const out = execFileSync(
    process.execPath,
    [join(root, "scripts/release.mjs"), "--bump", "minor", "--root", dir],
    { encoding: "utf8" },
  );
  assert.match(out, /DRY-RUN/);
  assert.match(out, /v0\.1\.0/);
  const after = PACKAGE_DIRS.map((name) => readFileSync(join(dir, "packages", name, "package.json"), "utf8"));
  assert.deepEqual(after, before);
  assert.match(readFileSync(join(dir, "CHANGELOG.md"), "utf8"), /A change/);
  assert.equal(existsSync(join(dir, "docs/releases/0.1.0.md")), false);
});

test("extractUnreleased stops at next heading", () => {
  assert.equal(extractUnreleased("# Changelog\n\n## Unreleased\n\n- x\n\n## v1\n- y\n"), "- x");
  assert.equal(extractUnreleased("# Changelog\n"), "");
});

test("consumeUnreleased removes the section even at end of file", () => {
  assert.equal(consumeUnreleased("## Unreleased\n\n- x\n"), "");
  assert.equal(consumeUnreleased("## Unreleased\n\n- x\n\n## v1\n- y\n"), "## v1\n- y\n");
  assert.equal(parseArgs(["--bump", "minor", "--execute", "--no-tag"]).noTag, true);
});

test("pnpm audit is a mandatory, unwaivable release gate everywhere", () => {
  const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
  const release = readFileSync(join(root, ".github/workflows/release.yml"), "utf8");
  assert.match(ci, /- run: pnpm audit\n/);
  assert.match(release, /- run: pnpm audit\n/);
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(pkg.scripts["audit:deps"], "pnpm audit");
  assert.equal(pkg.scripts["release:gate"], "pnpm audit && pnpm audit:prepublish");
  // executeRelease must run the dependency audit before anything else and
  // refuse when it fails; there is no waiver path for it.
  let called = false;
  assert.throws(
    () => executeRelease(root, {}, { dependencyAudit: () => { called = true; throw new Error("advisory"); } }),
    /advisory/,
  );
  assert.equal(called, true);
});
