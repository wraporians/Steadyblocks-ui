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
    ".sb-calendar", ".sb-calendar__header", ".sb-calendar__month",
    ".sb-calendar__nav", ".sb-calendar__grid", ".sb-calendar__row",
    ".sb-calendar__weekday", ".sb-calendar__cell", ".sb-calendar__day",
    ".sb-calendar__selected",
    ".sb-carousel", ".sb-carousel__viewport", ".sb-carousel__slide",
    ".sb-carousel__slide-title", ".sb-carousel__controls",
    ".sb-carousel__button", ".sb-carousel__dots", ".sb-carousel__dot",
    ".sb-carousel__status",
    ".sb-combobox", ".sb-combobox__label", ".sb-combobox__input",
    ".sb-combobox__clear", ".sb-combobox__listbox", ".sb-combobox__option",
    ".sb-combobox__empty", ".sb-combobox__error", ".sb-combobox__status",
    ".sb-command-trigger", ".sb-command", ".sb-command__title",
    ".sb-command__input", ".sb-command__listbox", ".sb-command__item",
    ".sb-command__shortcut", ".sb-command__empty", ".sb-command__close",
    ".sb-resizable", ".sb-resizable--horizontal", ".sb-resizable--vertical",
    ".sb-resizable__panel", ".sb-resizable__handle",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./advanced-inputs.css"], "./src/advanced-inputs.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /inset-inline/);
});

test("advanced-inputs.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
