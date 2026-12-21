import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "navigation.css"), "utf8");
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

test("navigation.css covers every component class contract and is exported", () => {
  for (const cls of [
    ".wc-alert-dialog", ".wc-alert-dialog__trigger", ".wc-alert-dialog__content",
    ".wc-alert-dialog__content--destructive", ".wc-alert-dialog__title",
    ".wc-alert-dialog__description", ".wc-alert-dialog__footer",
    ".wc-alert-dialog__cancel", ".wc-alert-dialog__action--destructive",
    ".wc-context-menu", ".wc-context-menu__trigger", ".wc-context-menu__content",
    ".wc-context-menu__item", ".wc-context-menu__item--destructive",
    ".wc-context-menu__label", ".wc-context-menu__separator", ".wc-context-menu__shortcut",
    ".wc-menubar", ".wc-menubar--sm", ".wc-menubar--lg", ".wc-menubar__menu",
    ".wc-menubar__trigger", ".wc-menubar__content", ".wc-menubar__item",
    ".wc-menubar__item--destructive", ".wc-menubar__label",
    ".wc-menubar__separator", ".wc-menubar__shortcut",
    ".wc-navigation-menu", ".wc-navigation-menu--vertical", ".wc-navigation-menu__list",
    ".wc-navigation-menu__item", ".wc-navigation-menu__trigger",
    ".wc-navigation-menu__content", ".wc-navigation-menu__link",
    ".wc-navigation-menu__link--active",
    ".wc-toggle-group", ".wc-toggle-group--outline", ".wc-toggle-group--vertical",
    ".wc-toggle-group__item",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./navigation.css"], "./src/navigation.css");
  assert.match(css, /min-height:2\.75rem/);
  assert.match(css, /aria-pressed="true"/);
  assert.match(css, /aria-current="page"/);
  assert.match(css, /::backdrop/);
});

test("navigation.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--wc-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--wc-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--wc-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
