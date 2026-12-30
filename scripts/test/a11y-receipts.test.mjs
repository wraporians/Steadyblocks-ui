import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { buildReceipts, missingRows, run } = await import("../a11y-receipts.mjs");

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "sb-a11y-"));
  mkdirSync(join(dir, "scripts"));
  mkdirSync(join(dir, "registry"));
  mkdirSync(join(dir, "docs"));
  copyFileSync(join(root, "scripts/a11y-receipts.mjs"), join(dir, "scripts/a11y-receipts.mjs"));
  copyFileSync(join(root, "registry/registry.json"), join(dir, "registry/registry.json"));
  return dir;
}

test("a11y receipts generates one not-run row per component and checks clean", () => {
  const dir = fixture();
  const out = execFileSync("node", [join(dir, "scripts/a11y-receipts.mjs")], { encoding: "utf8" });
  assert.match(out, /wrote 67 rows/);
  const body = readFileSync(join(dir, "docs/a11y-receipts.md"), "utf8");
  assert.match(body, /Status: \*\*not run yet\.\*\*/);
  assert.equal((body.match(/\| not run \| not run \|/g) ?? []).length, 67);
  const check = execFileSync("node", [join(dir, "scripts/a11y-receipts.mjs"), "--check"], { encoding: "utf8" });
  assert.match(check, /67 rows, 0 with a recorded result, 67 not run/);
});

test("a11y receipts preserves filled cells and fails check on missing rows", () => {
  const dir = fixture();
  execFileSync("node", [join(dir, "scripts/a11y-receipts.mjs")]);
  const file = join(dir, "docs/a11y-receipts.md");
  const filled = readFileSync(file, "utf8").replace(
    "| button | not run | not run |",
    "| button | 2026-12-31 · axe 4.10 · pass | not run |",
  );
  writeFileSync(file, filled);
  execFileSync("node", [join(dir, "scripts/a11y-receipts.mjs")]);
  assert.match(readFileSync(file, "utf8"), /\| button \| 2026-12-31 · axe 4\.10 · pass \| not run \|/);
  writeFileSync(file, filled.replace(/\| sidebar \|.*\n/, ""));
  assert.throws(
    () => execFileSync("node", [join(dir, "scripts/a11y-receipts.mjs"), "--check"], { encoding: "utf8" }),
    /missing rows: sidebar/,
  );
});

test("a11y receipts run() in-process covers generate, check and missing paths", () => {
  const dir = fixture();
  assert.equal(run(dir, []), 0);
  assert.equal(run(dir, ["--check"]), 0);
  const file = join(dir, "docs/a11y-receipts.md");
  writeFileSync(file, readFileSync(file, "utf8").replace(/\| sidebar \|.*\n/, ""));
  assert.equal(run(dir, ["--check"]), 1);
  const { rows } = buildReceipts([{ name: "button" }], "| button | x | y |");
  assert.deepEqual(rows, ["| button | x | y |"]);
  assert.deepEqual(missingRows([{ name: "button" }], ""), [{ name: "button" }]);
});
