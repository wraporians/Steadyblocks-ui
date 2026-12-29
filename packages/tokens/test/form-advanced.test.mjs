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
    ".sb-field", ".sb-field--horizontal", ".sb-field__label", ".sb-field__description",
    ".sb-field__error", ".sb-sr-only",
    ".sb-input-group", ".sb-input-group--sm", ".sb-input-group--lg",
    ".sb-input-group__addon", ".sb-input-group__addon--end", ".sb-input-group__input",
    ".sb-input-otp", ".sb-input-otp__segments", ".sb-input-otp__segment",
    ".sb-input-otp__segment--filled", ".sb-input-otp__segment--active", ".sb-input-otp__input",
    ".sb-native-select-wrap", ".sb-native-select", ".sb-native-select--sm", ".sb-native-select--lg",
    ".sb-slider", ".sb-slider__header", ".sb-slider__value", ".sb-slider__input",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./form-advanced.css"], "./src/form-advanced.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /::-webkit-slider-thumb/);
  assert.match(css, /::-moz-range-thumb/);
});

test("form-advanced.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /:focus-within\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
