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
    ".sb-attachment", ".sb-attachment--error", ".sb-attachment--uploading",
    ".sb-attachment__icon", ".sb-attachment__name", ".sb-attachment__link",
    ".sb-attachment__meta", ".sb-attachment__remove", ".sb-attachment-list",
    ".sb-bubble", ".sb-bubble--user", ".sb-bubble--assistant",
    ".sb-bubble--system", ".sb-bubble--tool", ".sb-bubble--start",
    ".sb-bubble--end", ".sb-bubble--first", ".sb-bubble--middle",
    ".sb-bubble--last", ".sb-bubble--single",
    ".sb-message", ".sb-message--user", ".sb-message__header",
    ".sb-message__author", ".sb-message__time", ".sb-message__status",
    ".sb-message__content",
    ".sb-message-scroller", ".sb-message-scroller__viewport",
    ".sb-message-scroller__latest",
    ".sb-trace", ".sb-trace__summary", ".sb-trace__steps", ".sb-trace__step",
    ".sb-trace__step--succeeded", ".sb-trace__step--failed",
    ".sb-trace__step--running", ".sb-trace__marker", ".sb-trace__label",
    ".sb-trace__meta", ".sb-trace__description", ".sb-trace__toggle",
    ".sb-trace__detail",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./agent-chat.css"], "./src/agent-chat.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /overflow-y:auto/);
});

test("agent-chat.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
