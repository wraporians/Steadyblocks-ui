import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "overlay.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("overlay.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".sb-popover", ".sb-popover__trigger", ".sb-popover__content",
    ".sb-tooltip", ".sb-tooltip__trigger", ".sb-tooltip__content",
    ".sb-hover-card", ".sb-hover-card__trigger", ".sb-hover-card__content",
    ".sb-overlay--top", ".sb-overlay--bottom", ".sb-overlay--left", ".sb-overlay--right",
    ".sb-overlay--align-start", ".sb-overlay--align-center", ".sb-overlay--align-end",
    ".sb-sheet__trigger", ".sb-sheet__content", ".sb-sheet__content--left", ".sb-sheet__content--right",
    ".sb-sheet__content--top", ".sb-sheet__content--bottom", ".sb-sheet__title", ".sb-sheet__close",
    ".sb-drawer__trigger", ".sb-drawer__content", ".sb-drawer__content--bottom", ".sb-drawer__handle",
    ".sb-drawer__title", ".sb-drawer__close",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./overlay.css"], "./src/overlay.css");
  assert.match(css, /\.sb-tooltip__content\{[^}]*pointer-events:none/);
  assert.match(css, /\.sb-sheet__content::backdrop/);
  assert.match(css, /min-height:var\(--sb-control-height\)/);
});

test("overlay.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
