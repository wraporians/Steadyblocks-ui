import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "agent-chat.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("agent-chat.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".wc-attachment", ".wc-attachment--error", ".wc-attachment--uploading",
    ".wc-attachment__icon", ".wc-attachment__name", ".wc-attachment__link",
    ".wc-attachment__meta", ".wc-attachment__remove", ".wc-attachment-list",
    ".wc-bubble", ".wc-bubble--user", ".wc-bubble--assistant",
    ".wc-bubble--system", ".wc-bubble--tool", ".wc-bubble--start",
    ".wc-bubble--end", ".wc-bubble--first", ".wc-bubble--middle",
    ".wc-bubble--last", ".wc-bubble--single",
    ".wc-message", ".wc-message--user", ".wc-message__header",
    ".wc-message__author", ".wc-message__time", ".wc-message__status",
    ".wc-message__content",
    ".wc-message-scroller", ".wc-message-scroller__viewport",
    ".wc-message-scroller__latest",
    ".wc-trace", ".wc-trace__summary", ".wc-trace__steps", ".wc-trace__step",
    ".wc-trace__step--succeeded", ".wc-trace__step--failed",
    ".wc-trace__step--running", ".wc-trace__marker", ".wc-trace__label",
    ".wc-trace__meta", ".wc-trace__description", ".wc-trace__toggle",
    ".wc-trace__detail",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./agent-chat.css"], "./src/agent-chat.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /overflow-y:auto/);
});

test("agent-chat.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
