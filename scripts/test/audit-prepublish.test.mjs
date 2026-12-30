import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PHASES, auditRepo, exportName, formatReport } from "../audit-prepublish.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("exportName maps kebab names and keeps the OTP acronym", () => {
  assert.equal(exportName("button"), "Button");
  assert.equal(exportName("radio-group"), "RadioGroup");
  assert.equal(exportName("input-otp"), "InputOTP");
  assert.equal(exportName("native-select"), "NativeSelect");
});

test("audit runs all nine phases over the full registry", () => {
  const report = auditRepo(root);
  assert.deepEqual(report.phases.map((phase) => phase.name), [...PHASES]);
  assert.equal(report.summary.components, 67);
  assert.equal(report.summary.target, 67);
  for (const phase of report.phases) {
    assert.ok(["PASS", "FAIL", "WARN", "SKIP"].includes(phase.status), phase.name);
    assert.ok(phase.checks.length > 0, phase.name);
  }
  // Parity/docs/tests for implemented components must not silently fail:
  // every failure must be a known, documented gate blocker.
  const knownBlockers = new Set([]);
  for (const failure of report.failures) {
    assert.ok(knownBlockers.has(failure.id), `${failure.phase}/${failure.id}: ${failure.message}`);
  }
});

test("real ESLint wiring passes the quality gate", () => {
  const report = auditRepo(root);
  const lint = report.phases
    .find((phase) => phase.name === "quality")
    .checks.find((check) => check.id === "lint-real");
  assert.equal(lint.status, "PASS");
  assert.match(lint.message, /Real ESLint wired/);
  assert.equal(report.ok, true);
});

test("coverage wiring passes the tests gate", () => {
  const report = auditRepo(root);
  const coverage = report.phases
    .find((phase) => phase.name === "tests")
    .checks.find((check) => check.id === "coverage");
  assert.equal(coverage.status, "PASS");
  assert.match(coverage.message, /Coverage wired: c8/);
  assert.match(coverage.message, /pnpm test:coverage/);
});

test("report names phases, counts and honest skips", () => {
  const text = formatReport(auditRepo(root));
  assert.match(text, /67 of 67 components/);
  assert.match(text, /\[WARN\] quality/);
  assert.match(text, /sonarqube/);
  assert.match(text, /AUDIT PASS/);
  const parityOnly = formatReport(auditRepo(root), "parity");
  assert.match(parityOnly, /parity/);
  assert.doesNotMatch(parityOnly, /\[FAIL\] quality/);
});
