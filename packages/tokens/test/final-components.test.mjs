import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "final-components.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("final-components.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".sb-chart", ".sb-chart--column", ".sb-chart__title", ".sb-chart__summary",
    ".sb-chart__visual", ".sb-chart__bar-row", ".sb-chart__bar-track",
    ".sb-chart__bar", ".sb-chart__table", ".sb-chart__empty",
    ".sb-code-block", ".sb-code-block__header", ".sb-code-block__language",
    ".sb-code-block__copy", ".sb-code-block__pre", ".sb-code-block__code",
    ".sb-code-block__line-number", ".sb-code-block__status",
    ".sb-data-table", ".sb-data-table__toolbar", ".sb-data-table__filter",
    ".sb-data-table__status", ".sb-data-table__table", ".sb-data-table__caption",
    ".sb-data-table__sort", ".sb-data-table__checkbox",
    ".sb-data-table__selected-cue", ".sb-data-table__pagination",
    ".sb-date-picker", ".sb-date-picker__label", ".sb-date-picker__input",
    ".sb-date-picker__toggle", ".sb-date-picker__panel", ".sb-date-picker__error",
    ".sb-questionnaire", ".sb-questionnaire__title",
    ".sb-questionnaire__progress", ".sb-questionnaire__fieldset",
    ".sb-questionnaire__legend", ".sb-questionnaire__option",
    ".sb-questionnaire__text", ".sb-questionnaire__nav",
    ".sb-sidebar", ".sb-sidebar--collapsed", ".sb-sidebar__header",
    ".sb-sidebar__toggle", ".sb-sidebar__group-label", ".sb-sidebar__list",
    ".sb-sidebar__item", ".sb-sidebar__item-initial", ".sb-sidebar__badge", ".sb-sidebar__current-cue",
    ".sb-sidebar__footer",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./final-components.css"], "./src/final-components.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /margin-inline-start/);
  assert.match(css, /\.sb-sidebar--collapsed \.sb-sidebar__item-initial\{display:inline\}/);
  assert.match(css, /\.sb-sidebar--collapsed \.sb-sidebar__footer\{position:absolute/);
});

test("final-components.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
