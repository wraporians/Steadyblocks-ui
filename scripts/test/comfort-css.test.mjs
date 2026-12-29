import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkComfortCss } from "../check-comfort-css.mjs";
import { buildReceipts, contrast } from "../generate-contrast-receipts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("comfort-css gate passes on the repo and counts consumption", () => {
  const { ok, violations, counts } = checkComfortCss(root);
  assert.deepEqual(violations, []);
  assert.equal(ok, true);
  assert.ok(counts["--sb-control-height"] > 50);
  assert.ok(counts["--sb-space-* (total)"] > 100);
});

test("comfort-css gate rejects hard-coded radius/height/duration/width-transition", () => {
  const dir = mkdtempSync(join(tmpdir(), "sb-comfort-"));
  mkdirSync(join(dir, "packages/tokens/src"), { recursive: true });
  writeFileSync(
    join(dir, "packages/tokens/src/bad.css"),
    ".x{min-height:2.75rem;border-radius:.625rem;transition:width .15s ease}",
  );
  const { ok, violations } = checkComfortCss(dir);
  assert.equal(ok, false);
  assert.ok(violations.some((v) => v.includes("2.75rem")));
  assert.ok(violations.some((v) => v.includes(".625rem")));
  assert.ok(violations.some((v) => v.includes(".15s")));
  assert.ok(violations.some((v) => v.includes("transform/opacity")));
});

test("contrast receipts match tokens.css, clear AA, and match the audit table", () => {
  const { markdown, failures } = buildReceipts(root);
  assert.deepEqual(failures, []);
  assert.equal(readFileSync(join(root, "docs/contrast-receipts.md"), "utf8"), markdown);
  assert.match(markdown, /\| level light \| 15\.56 \| 7\.28 \| 6\.05 \| 6\.52 \|/);
  assert.match(markdown, /\| graphite dark \| 15\.39 \| 9\.13 \| 15\.39 \| 14\.75 \|/);
  assert.ok(Math.abs(contrast("#000000", "#ffffff") - 21) < 0.01);
});
