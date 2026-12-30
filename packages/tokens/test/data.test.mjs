import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "data.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("data.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".sb-dropdown-menu", ".sb-dropdown-menu__trigger", ".sb-dropdown-menu__content",
    ".sb-dropdown-menu__content--end", ".sb-dropdown-menu__item",
    ".sb-dropdown-menu__item--destructive", ".sb-dropdown-menu__label",
    ".sb-dropdown-menu__separator", ".sb-dropdown-menu__shortcut",
    ".sb-select", ".sb-select--sm", ".sb-select--lg", ".sb-select__trigger",
    ".sb-select__content", ".sb-select__option", ".sb-select__group-label",
    ".sb-table", ".sb-table--striped", ".sb-table__wrapper", ".sb-table__caption",
    ".sb-table__head", ".sb-table__cell", ".sb-table__sort",
    ".sb-pagination", ".sb-pagination__content", ".sb-pagination__link",
    ".sb-pagination__ellipsis", ".sb-scroll-area", ".sb-scroll-area--horizontal",
    ".sb-scroll-area__viewport",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./data.css"], "./src/data.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /aria-current="page"/);
  assert.match(css, /::-webkit-scrollbar/);
});

test("data.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});

test("data.css: dropdown/select origin-aware enter, independent scale/translate", () => {
  // Same keyframes as overlay.css, duplicated so data.css works standalone.
  assert.match(css, /@keyframes sb-overlay-in\{from\{opacity:0;scale:\.98\}to\{opacity:1;scale:1\}\}/);
  assert.doesNotMatch(css, /transform:translate/);
  for (const [selector, origin] of [
    [".sb-dropdown-menu__content--start", "top left"],
    [".sb-dropdown-menu__content--center", "top center"],
    [".sb-dropdown-menu__content--end", "top right"],
    [".sb-select__content", "top center"],
  ]) assert.match(css, new RegExp(`${selector.replaceAll(".", "\\.")}[^{]*\\{[^}]*transform-origin:${origin}`), selector);
  // Align-center centring survives the enter scale (independent properties).
  assert.match(css, /\.sb-dropdown-menu__content--center\{left:50%;translate:-50% 0;/);
  assert.match(css, /prefers-reduced-motion:no-preference\)\{\.sb-dropdown-menu__content:not\(\[hidden\]\),\.sb-select__content:not\(\[hidden\]\)\{animation:sb-overlay-in var\(--sb-motion-fast\) var\(--sb-ease-out\)\}/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.sb-dropdown-menu__content,[^}]*\.sb-select__content,[^}]*\{transition:none;animation:none\}/);
  assert.doesNotMatch(css, /transition:all|animation:[^;}]*\d+m?s\b/);
});
