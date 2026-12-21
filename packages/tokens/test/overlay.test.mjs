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
    ".wc-popover", ".wc-popover__trigger", ".wc-popover__content",
    ".wc-tooltip", ".wc-tooltip__trigger", ".wc-tooltip__content",
    ".wc-hover-card", ".wc-hover-card__trigger", ".wc-hover-card__content",
    ".wc-overlay--top", ".wc-overlay--bottom", ".wc-overlay--left", ".wc-overlay--right",
    ".wc-overlay--align-start", ".wc-overlay--align-center", ".wc-overlay--align-end",
    ".wc-sheet__trigger", ".wc-sheet__content", ".wc-sheet__content--left", ".wc-sheet__content--right",
    ".wc-sheet__content--top", ".wc-sheet__content--bottom", ".wc-sheet__title", ".wc-sheet__close",
    ".wc-drawer__trigger", ".wc-drawer__content", ".wc-drawer__content--bottom", ".wc-drawer__handle",
    ".wc-drawer__title", ".wc-drawer__close",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./overlay.css"], "./src/overlay.css");
  assert.match(css, /\.wc-tooltip__content\{[^}]*pointer-events:none/);
  assert.match(css, /\.wc-sheet__content::backdrop/);
  assert.match(css, /min-height:2\.75rem/);
});

test("overlay.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
