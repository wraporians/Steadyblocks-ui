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

test("overlay.css: origin-aware enter per side+align, independent scale/translate", () => {
  // One shared keyframe: fade + scale .98 -> 1 via the independent scale
  // property, so align-center translate centring is never overwritten.
  assert.match(css, /@keyframes sb-overlay-in\{from\{opacity:0;scale:\.98\}to\{opacity:1;scale:1\}\}/);
  assert.doesNotMatch(css, /transform:translate/);
  assert.match(css, /\.sb-overlay--bottom\.sb-overlay--align-center[^{]*\{left:50%;translate:-50% 0\}/);
  assert.match(css, /\.sb-overlay--left\.sb-overlay--align-center[^{]*\{top:50%;translate:0 -50%\}/);
  // Origin on the trigger-facing edge (center align) or corner (start/end).
  for (const [selector, origin] of [
    [".sb-overlay--bottom", "top center"], [".sb-overlay--top", "bottom center"],
    [".sb-overlay--left", "center right"], [".sb-overlay--right", "center left"],
    [".sb-overlay--bottom.sb-overlay--align-start", "top left"],
    [".sb-overlay--top.sb-overlay--align-start", "bottom left"],
    [".sb-overlay--bottom.sb-overlay--align-end", "top right"],
    [".sb-overlay--top.sb-overlay--align-end", "bottom right"],
    [".sb-overlay--left.sb-overlay--align-start", "top right"],
    [".sb-overlay--right.sb-overlay--align-start", "top left"],
    [".sb-overlay--left.sb-overlay--align-end", "bottom right"],
    [".sb-overlay--right.sb-overlay--align-end", "bottom left"],
    [".sb-sheet__content--right", "center right"], [".sb-sheet__content--left", "center left"],
    [".sb-sheet__content--bottom", "bottom center"], [".sb-sheet__content--top", "top center"],
  ]) assert.match(css, new RegExp(`${selector.replaceAll(".", "\\.")}[^{]*\\{[^}]*transform-origin:${origin}`), selector);
  // Durations come from motion tokens only; reduced motion is instant.
  assert.match(css, /\.sb-popover__content:not\(\[hidden\]\)[^{]*\{animation:sb-overlay-in var\(--sb-motion-base\) var\(--sb-ease-out\)\}/);
  assert.match(css, /\.sb-sheet__content\[open\][^{]*\{animation:sb-overlay-in var\(--sb-motion-slow\)/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.sb-popover__content,[^}]*\{animation:none/);
  assert.doesNotMatch(css, /transition:all|animation:[^;}]*\d+m?s\b/);
});
