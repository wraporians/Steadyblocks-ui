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
    ".wc-empty", ".wc-empty--outline", ".wc-empty__icon", ".wc-empty__title",
    ".wc-empty__description", ".wc-empty__action", ".wc-empty__action-button",
    ".wc-item-group", ".wc-item", ".wc-item--outline", ".wc-item--muted",
    ".wc-item__row", ".wc-item__main", ".wc-item__media", ".wc-item__content",
    ".wc-item__title", ".wc-item__description", ".wc-item__meta",
    ".wc-item__selected", ".wc-item__actions",
    ".wc-marker", ".wc-marker--info", ".wc-marker--success",
    ".wc-marker--warning", ".wc-marker--danger", ".wc-marker__icon",
    ".wc-direction",
    ".wc-toast-viewport", ".wc-toast-viewport--top-start",
    ".wc-toast-viewport--bottom-end", ".wc-toast", ".wc-toast--success",
    ".wc-toast--warning", ".wc-toast--danger", ".wc-toast__icon",
    ".wc-toast__body", ".wc-toast__title", ".wc-toast__description",
    ".wc-toast__action", ".wc-toast__dismiss",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./feedback.css"], "./src/feedback.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /inset-inline-end/);
  assert.match(css, /border-inline-start/);
});

test("feedback.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
