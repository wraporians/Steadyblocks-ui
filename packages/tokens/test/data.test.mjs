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
    ".wc-dropdown-menu", ".wc-dropdown-menu__trigger", ".wc-dropdown-menu__content",
    ".wc-dropdown-menu__content--end", ".wc-dropdown-menu__item",
    ".wc-dropdown-menu__item--destructive", ".wc-dropdown-menu__label",
    ".wc-dropdown-menu__separator", ".wc-dropdown-menu__shortcut",
    ".wc-select", ".wc-select--sm", ".wc-select--lg", ".wc-select__trigger",
    ".wc-select__content", ".wc-select__option", ".wc-select__group-label",
    ".wc-table", ".wc-table--striped", ".wc-table__wrapper", ".wc-table__caption",
    ".wc-table__head", ".wc-table__cell", ".wc-table__sort",
    ".wc-pagination", ".wc-pagination__content", ".wc-pagination__link",
    ".wc-pagination__ellipsis", ".wc-scroll-area", ".wc-scroll-area--horizontal",
    ".wc-scroll-area__viewport",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./data.css"], "./src/data.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /aria-current="page"/);
  assert.match(css, /::-webkit-scrollbar/);
});

test("data.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
