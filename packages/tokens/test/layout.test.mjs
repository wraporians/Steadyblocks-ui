import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "layout.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("layout.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".wc-aspect-ratio", ".wc-breadcrumb", ".wc-breadcrumb__list", ".wc-breadcrumb__item",
    ".wc-breadcrumb__link", ".wc-breadcrumb__page", ".wc-breadcrumb__separator", ".wc-breadcrumb__ellipsis",
    ".wc-button-group", ".wc-button-group--vertical", ".wc-button-group__separator",
    ".wc-kbd", ".wc-kbd--sm", ".wc-kbd--lg", ".wc-kbd-group",
    ".wc-typography--h1", ".wc-typography--h4", ".wc-typography--lead", ".wc-typography--body",
    ".wc-typography--small", ".wc-typography--muted", ".wc-typography--code", ".wc-sr-only",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./layout.css"], "./src/layout.css");
  // Attached button group: square inner corners, shared border overlap.
  assert.match(css, /\.wc-button-group>\*\{border-radius:0/);
  assert.match(css, /margin-left:-1px/);
  assert.match(css, /:first-child\{border-top-left-radius/);
  // Aspect ratio child fills; typography keeps a readable measure.
  assert.match(css, /\.wc-aspect-ratio>\*\{position:absolute;inset:0/);
  assert.match(css, /max-width:65ch/);
});

test("layout.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /\.wc-breadcrumb__link:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
