import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "feedback.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("feedback.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".sb-empty", ".sb-empty--outline", ".sb-empty__icon", ".sb-empty__title",
    ".sb-empty__description", ".sb-empty__action", ".sb-empty__action-button",
    ".sb-item-group", ".sb-item", ".sb-item--outline", ".sb-item--muted",
    ".sb-item__row", ".sb-item__main", ".sb-item__media", ".sb-item__content",
    ".sb-item__title", ".sb-item__description", ".sb-item__meta",
    ".sb-item__selected", ".sb-item__actions",
    ".sb-marker", ".sb-marker--info", ".sb-marker--success",
    ".sb-marker--warning", ".sb-marker--danger", ".sb-marker__icon",
    ".sb-direction",
    ".sb-toast-viewport", ".sb-toast-viewport--top-start",
    ".sb-toast-viewport--bottom-end", ".sb-toast", ".sb-toast--success",
    ".sb-toast--warning", ".sb-toast--danger", ".sb-toast__icon",
    ".sb-toast__body", ".sb-toast__title", ".sb-toast__description",
    ".sb-toast__action", ".sb-toast__dismiss",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./feedback.css"], "./src/feedback.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /inset-inline-end/);
  assert.match(css, /border-inline-start/);
});

test("feedback.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
