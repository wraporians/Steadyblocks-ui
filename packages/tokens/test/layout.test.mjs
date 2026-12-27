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
    ".sb-aspect-ratio", ".sb-breadcrumb", ".sb-breadcrumb__list", ".sb-breadcrumb__item",
    ".sb-breadcrumb__link", ".sb-breadcrumb__page", ".sb-breadcrumb__separator", ".sb-breadcrumb__ellipsis",
    ".sb-button-group", ".sb-button-group--vertical", ".sb-button-group__separator",
    ".sb-kbd", ".sb-kbd--sm", ".sb-kbd--lg", ".sb-kbd-group",
    ".sb-typography--h1", ".sb-typography--h4", ".sb-typography--lead", ".sb-typography--body",
    ".sb-typography--small", ".sb-typography--muted", ".sb-typography--code", ".sb-sr-only",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./layout.css"], "./src/layout.css");
  // Attached button group: square inner corners, shared border overlap.
  assert.match(css, /\.sb-button-group>\*\{border-radius:0/);
  assert.match(css, /margin-left:-1px/);
  assert.match(css, /:first-child\{border-top-left-radius/);
  // Aspect ratio child fills; typography keeps a readable measure.
  assert.match(css, /\.sb-aspect-ratio>\*\{position:absolute;inset:0/);
  assert.match(css, /max-width:65ch/);
});

test("layout.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /\.sb-breadcrumb__link:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
