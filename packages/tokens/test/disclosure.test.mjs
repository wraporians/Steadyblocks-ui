import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "disclosure.css"), "utf8");

test("disclosure.css covers every component class contract", () => {
  for (const cls of [
    ".wc-alert", ".wc-alert--danger", ".wc-alert__icon", ".wc-alert__title", ".wc-alert__description",
    ".wc-accordion", ".wc-accordion__trigger", ".wc-accordion__content",
    ".wc-collapsible", ".wc-collapsible__trigger", ".wc-collapsible__content",
    ".wc-tabs", ".wc-tabs__list", ".wc-tabs__trigger", ".wc-tabs__content",
    ".wc-toggle", ".wc-toggle--outline", ".wc-toggle--ghost", ".wc-toggle--sm", ".wc-toggle--lg",
  ]) assert.ok(css.includes(cls), cls);
  assert.match(css, /aria-expanded="true"/);
  assert.match(css, /aria-selected="true"/);
  assert.match(css, /aria-pressed="true"/);
  assert.match(css, /\[hidden\]\{display:none\}/);
});

test("disclosure.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  // Only var() fallbacks may carry hex, matching display.css/form.css pattern.
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
