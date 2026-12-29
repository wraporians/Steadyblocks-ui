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
    ".sb-alert-dialog", ".sb-alert-dialog__trigger", ".sb-alert-dialog__content",
    ".sb-alert-dialog__content--destructive", ".sb-alert-dialog__title",
    ".sb-alert-dialog__description", ".sb-alert-dialog__footer",
    ".sb-alert-dialog__cancel", ".sb-alert-dialog__action--destructive",
    ".sb-context-menu", ".sb-context-menu__trigger", ".sb-context-menu__content",
    ".sb-context-menu__item", ".sb-context-menu__item--destructive",
    ".sb-context-menu__label", ".sb-context-menu__separator", ".sb-context-menu__shortcut",
    ".sb-menubar", ".sb-menubar--sm", ".sb-menubar--lg", ".sb-menubar__menu",
    ".sb-menubar__trigger", ".sb-menubar__content", ".sb-menubar__item",
    ".sb-menubar__item--destructive", ".sb-menubar__label",
    ".sb-menubar__separator", ".sb-menubar__shortcut",
    ".sb-navigation-menu", ".sb-navigation-menu--vertical", ".sb-navigation-menu__list",
    ".sb-navigation-menu__item", ".sb-navigation-menu__trigger",
    ".sb-navigation-menu__content", ".sb-navigation-menu__link",
    ".sb-navigation-menu__link--active",
    ".sb-toggle-group", ".sb-toggle-group--outline", ".sb-toggle-group--vertical",
    ".sb-toggle-group__item",
  ]) assert.ok(css.includes(cls), cls);
  assert.equal(pkg.exports["./navigation.css"], "./src/navigation.css");
  assert.match(css, /min-height:var\(--sb-control-height\)/);
  assert.match(css, /aria-pressed="true"/);
  assert.match(css, /aria-current="page"/);
  assert.match(css, /::backdrop/);
});

test("navigation.css: semantic tokens, focus ring, reduced motion, forced colours", () => {
  assert.match(css, /var\(--sb-focus\)/);
  assert.match(css, /:focus-visible\{outline:2px solid var\(--sb-focus\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /forced-colors:active/);
  const withoutFallbacks = css.replace(/var\(--sb-[a-z-]+,#[0-9a-f]{3,8}\)/gi, "");
  assert.doesNotMatch(withoutFallbacks, /#[0-9a-f]{3,8}\b/i);
});
