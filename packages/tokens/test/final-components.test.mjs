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
    ".wc-chart", ".wc-chart--column", ".wc-chart__title", ".wc-chart__summary",
    ".wc-chart__visual", ".wc-chart__bar-row", ".wc-chart__bar-track",
    ".wc-chart__bar", ".wc-chart__table", ".wc-chart__empty",
    ".wc-code-block", ".wc-code-block__header", ".wc-code-block__language",
    ".wc-code-block__copy", ".wc-code-block__pre", ".wc-code-block__code",
    ".wc-code-block__line-number", ".wc-code-block__status",
    ".wc-data-table", ".wc-data-table__toolbar", ".wc-data-table__filter",
    ".wc-data-table__status", ".wc-data-table__table", ".wc-data-table__caption",
    ".wc-data-table__sort", ".wc-data-table__checkbox",
    ".wc-data-table__selected-cue", ".wc-data-table__pagination",
    ".wc-date-picker", ".wc-date-picker__label", ".wc-date-picker__input",
    ".wc-date-picker__toggle", ".wc-date-picker__panel", ".wc-date-picker__error",
    ".wc-questionnaire", ".wc-questionnaire__title",
    ".wc-questionnaire__progress", ".wc-questionnaire__fieldset",
    ".wc-questionnaire__legend", ".wc-questionnaire__option",
    ".wc-questionnaire__text", ".wc-questionnaire__nav",
    ".wc-sidebar", ".wc-sidebar--collapsed", ".wc-sidebar__header",
    ".wc-sidebar__toggle", ".wc-sidebar__group-label", ".wc-sidebar__list",
    ".wc-sidebar__item", ".wc-sidebar__badge", ".wc-sidebar__current-cue",
    ".wc-sidebar__footer",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./final-components.css"], "./src/final-components.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /margin-inline-start/);
});

test("final-components.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
