import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "form-advanced.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("form-advanced.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".wc-field", ".wc-field--horizontal", ".wc-field__label", ".wc-field__description",
    ".wc-field__error", ".wc-sr-only",
    ".wc-input-group", ".wc-input-group--sm", ".wc-input-group--lg",
    ".wc-input-group__addon", ".wc-input-group__addon--end", ".wc-input-group__input",
    ".wc-input-otp", ".wc-input-otp__segments", ".wc-input-otp__segment",
    ".wc-input-otp__segment--filled", ".wc-input-otp__segment--active", ".wc-input-otp__input",
    ".wc-native-select-wrap", ".wc-native-select", ".wc-native-select--sm", ".wc-native-select--lg",
    ".wc-slider", ".wc-slider__header", ".wc-slider__value", ".wc-slider__input",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./form-advanced.css"], "./src/form-advanced.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /::-webkit-slider-thumb/);
  assert.match(css, /::-moz-range-thumb/);
});

test("form-advanced.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /:focus-within\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
