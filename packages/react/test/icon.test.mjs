import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeIcon, Icon, Sidebar } from "../dist/index.js";

test("icon: decorative by default, currentColor, size/stroke/rotate/flip", () => {
  const out = renderToStaticMarkup(h(Icon, {
    name: "home", size: "lg", strokeWidth: 1.5, rotate: 45,
    flipHorizontal: true, className: "extra", "data-testid": "home-icon",
  }));
  assert.match(out, /aria-hidden="true"/);
  assert.match(out, /stroke="currentColor"/);
  assert.match(out, /width="24"/);
  assert.match(out, /stroke-width="1.5"/);
  assert.match(out, /rotate\(45deg\) scale\(-1, 1\)/);
  assert.match(out, /class="sb-icon sb-icon--lg extra"/);
  assert.match(out, /data-testid="home-icon"/);
  assert.match(out, /data-icon="home"/);
  assert.doesNotMatch(out, /role="img"/);
});

test("icon: label makes it an image; custom paths and colour", () => {
  const out = renderToStaticMarkup(h(Icon, {
    paths: ["M4 12 L20 12"], label: "Divider", color: "rebeccapurple", size: 32,
  }));
  assert.match(out, /role="img"/);
  assert.match(out, /aria-label="Divider"/);
  assert.match(out, /stroke="rebeccapurple"/);
  assert.match(out, /width="32"/);
  assert.match(out, /<line x1="4" y1="12" x2="20" y2="12"><\/line>/);
});

test("icon: individual export renders its definition", () => {
  const out = renderToStaticMarkup(h(HomeIcon, { label: "Home" }));
  assert.match(out, /data-icon="home"/);
  assert.match(out, /aria-label="Home"/);
});

test("sidebar: item icon expanded and collapsed, initial fallback, tooltip", () => {
  const groups = [{
    id: "main", label: "Main",
    items: [
      { id: "home", label: "Home", href: "#home", icon: "home", current: true },
      { id: "plain", label: "Plain", href: "#plain" },
    ],
  }];
  const expanded = renderToStaticMarkup(h(Sidebar, { label: "Primary", groups }));
  assert.match(expanded, /sb-sidebar__item-icon/);
  assert.match(expanded, /data-icon="home"/);
  assert.match(expanded, /sb-sidebar__item-label">Home</);
  assert.match(expanded, /sb-sidebar__item-initial" aria-hidden="true">P</);
  const collapsed = renderToStaticMarkup(h(Sidebar, {
    label: "Primary", groups, defaultCollapsed: true,
  }));
  assert.match(collapsed, /data-icon="home"/);
  assert.match(collapsed, /title="Home"/);
  assert.match(collapsed, /aria-label="Home"/);
});
