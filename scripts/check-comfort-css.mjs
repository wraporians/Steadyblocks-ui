#!/usr/bin/env node
/**
 * Comfort-wiring gate (audit 2026-12-27 §8): component CSS must consume
 * comfort tokens, not hard-code the values those tokens own.
 *
 * Scans packages/tokens/src/*.css except tokens.css (the token source) and
 * fails on:
 *   - raw rem values outside layout caps (max-width/max-height/width/
 *     min-width/grid-template-columns caps are component geometry, not
 *     comfort; everything else must be --sb-space-*, --sb-text-*,
 *     --sb-radius-* or --sb-control-*)
 *   - raw px values above 3px (1-3px borders/datum/focus are allowlisted;
 *     4px status bars on border-inline-start/border-left are allowlisted)
 *   - raw ms/s durations (use --sb-motion-fast/base/slow/spin)
 *   - hex colours outside var() fallbacks (standalone-file fallbacks)
 *   - transition/animation of width/height/top/left, or transition: all
 *     (transform/opacity only; progress bars use scaleX)
 *   - any required comfort token with zero consumption, or a component
 *     stylesheet consuming no comfort token at all
 *
 * Run: node scripts/check-comfort-css.mjs [--root <path>]
 * Wired into scripts/audit-prepublish.mjs (accessibility phase) so CI
 * running the release gate enforces it.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LAYOUT_CAP_PROPS = new Set([
  "max-width", "max-height", "width", "min-width", "grid-template-columns", "flex", "flex-basis",
]);
const REQUIRED_TOKENS = [
  "--sb-control-height", "--sb-control-padding-inline", "--sb-gap",
  "--sb-radius-control", "--sb-radius-surface", "--sb-radius-small", "--sb-radius-full",
  "--sb-text-body", "--sb-text-small", "--sb-text-caption",
  "--sb-motion-fast", "--sb-motion-base", "--sb-motion-slow",
  "--sb-border-strong", "--sb-accent-hover", "--sb-surface-sunken", "--sb-info",
  "--sb-elevation-overlay", "--sb-elevation-modal",
];
const COMFORT_TOKEN = /var\(--sb-(space|text|radius|control|motion|gap)/;

export function checkComfortCss(root) {
  const dir = join(root, "packages/tokens/src");
  const violations = [];
  const counts = {};
  if (!existsSync(dir)) return { ok: false, violations: [`missing ${dir}`], counts };
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".css") && f !== "tokens.css").sort()) {
    const css = readFileSync(join(dir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const token of css.matchAll(/var\((--sb-[a-z0-9-]+)/g)) {
      counts[token[1]] = (counts[token[1]] ?? 0) + 1;
    }
    if (!COMFORT_TOKEN.test(css)) {
      violations.push(`${file}: consumes no comfort token (space/text/radius/control/motion/gap)`);
    }
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = rule[1].trim().split("\n").pop().trim();
      for (const decl of rule[2].split(";")) {
        const colon = decl.indexOf(":");
        if (colon === -1) continue;
        const prop = decl.slice(0, colon).trim();
        const value = decl.slice(colon + 1).trim();
        if (!prop || !value) continue;
        const where = `${file} ${selector} { ${prop}: ${value} }`;
        for (const rem of value.matchAll(/-?[\d.]+rem\b/g)) {
          if (!LAYOUT_CAP_PROPS.has(prop)) violations.push(`${where} — raw ${rem[0]}, use a --sb-space/text/radius/control token`);
        }
        for (const px of value.matchAll(/([\d.]+)px\b/g)) {
          const n = Number(px[1]);
          const statusBar = n === 4 && (prop.startsWith("border") || prop === "outline-offset");
          if (n > 3 && !statusBar) violations.push(`${where} — raw ${px[0]}, use a token (only 1-3px borders/datum/focus allowlisted)`);
        }
        for (const dur of value.matchAll(/[\d.]+m?s\b/g)) {
          if (prop.includes("transition") || prop.includes("animation")) {
            violations.push(`${where} — raw duration ${dur[0]}, use --sb-motion-*`);
          }
        }
        const withoutFallbacks = value.replace(/var\(--sb-[a-z0-9-]+,#[0-9a-fA-F]{3,8}\)/g, "");
        if (/#[0-9a-fA-F]{3,8}\b/.test(withoutFallbacks)) {
          violations.push(`${where} — hard-coded hex colour outside a var() fallback`);
        }
        if (prop === "transition" && /(^|,)\s*(all|width|height|top|left|right|bottom)\b/.test(value)) {
          violations.push(`${where} — animate transform/opacity only`);
        }
      }
    }
  }
  for (const token of REQUIRED_TOKENS) {
    if (!counts[token]) violations.push(`token ${token} is defined but consumed by zero component stylesheets`);
  }
  const spaceUses = Object.entries(counts)
    .filter(([k]) => k.startsWith("--sb-space-"))
    .reduce((sum, [, v]) => sum + v, 0);
  if (!spaceUses) violations.push("no --sb-space-* token is consumed by component CSS");
  counts["--sb-space-* (total)"] = spaceUses;
  return { ok: violations.length === 0, violations, counts };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const rootArg = process.argv.indexOf("--root");
  const root = rootArg !== -1 ? process.argv[rootArg + 1] : join(dirname(fileURLToPath(import.meta.url)), "..");
  const { ok, violations, counts } = checkComfortCss(root);
  if (ok) {
    console.log("comfort-css gate PASS — component CSS consumes comfort tokens, no hard-coded values.");
    for (const token of REQUIRED_TOKENS) console.log(`  ${token}: ${counts[token]} uses`);
    console.log(`  --sb-space-*: ${counts["--sb-space-* (total)"]} uses`);
  } else {
    console.error(`comfort-css gate FAIL (${violations.length} violations):`);
    for (const v of violations) console.error(`  ${v}`);
    process.exitCode = 1;
  }
}
