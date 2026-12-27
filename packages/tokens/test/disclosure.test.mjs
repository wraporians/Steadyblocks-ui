import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "disclosure.css"), "utf8");

test("disclosure.css covers every component class contract", () => {
  for (const cls of [
    ".sb-alert", ".sb-alert--danger", ".sb-alert__icon", ".sb-alert__title", ".sb-alert__description",
    ".sb-accordion", ".sb-accordion__trigger", ".sb-accordion__content",
    ".sb-collapsible", ".sb-collapsible__trigger", ".sb-collapsible__content",
    ".sb-tabs", ".sb-tabs__list", ".sb-tabs__trigger", ".sb-tabs__content",
    ".sb-toggle", ".sb-toggle--outline", ".sb-toggle--ghost", ".sb-toggle--sm", ".sb-toggle--lg",
  ]) assert.ok(css.includes(cls), cls);
  assert.match(css, /aria-expanded="true"/);
  assert.match(css, /aria-selected="true"/);
  assert.match(css, /aria-pressed="true"/);
  assert.match(css, /\[hidden\]\{display:none\}/);
});

test("disclosure.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  // Only var() fallbacks may carry hex, matching display.css/form.css pattern.
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
