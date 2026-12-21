import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "advanced-inputs.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("advanced-inputs.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".wc-calendar", ".wc-calendar__header", ".wc-calendar__month",
    ".wc-calendar__nav", ".wc-calendar__grid", ".wc-calendar__row",
    ".wc-calendar__weekday", ".wc-calendar__cell", ".wc-calendar__day",
    ".wc-calendar__selected",
    ".wc-carousel", ".wc-carousel__viewport", ".wc-carousel__slide",
    ".wc-carousel__slide-title", ".wc-carousel__controls",
    ".wc-carousel__button", ".wc-carousel__dots", ".wc-carousel__dot",
    ".wc-carousel__status",
    ".wc-combobox", ".wc-combobox__label", ".wc-combobox__input",
    ".wc-combobox__clear", ".wc-combobox__listbox", ".wc-combobox__option",
    ".wc-combobox__empty", ".wc-combobox__error", ".wc-combobox__status",
    ".wc-command-trigger", ".wc-command", ".wc-command__title",
    ".wc-command__input", ".wc-command__listbox", ".wc-command__item",
    ".wc-command__shortcut", ".wc-command__empty", ".wc-command__close",
    ".wc-resizable", ".wc-resizable--horizontal", ".wc-resizable--vertical",
    ".wc-resizable__panel", ".wc-resizable__handle",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./advanced-inputs.css"], "./src/advanced-inputs.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /inset-inline/);
});

test("advanced-inputs.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
