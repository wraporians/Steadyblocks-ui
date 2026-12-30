import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { HomeIcon, Icon, Sidebar } from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("icon: decorative by default, currentColor, config props, attrs", async () => {
  const out = await render(h(Icon, {
    name: "home", size: "sm", strokeWidth: 3, rotate: 90, flipVertical: true,
    class: "extra", "data-testid": "home-icon",
  }));
  assert.match(out, /aria-hidden="true"/);
  assert.match(out, /stroke="currentColor"/);
  assert.match(out, /width="16"/);
  assert.match(out, /stroke-width="3"/);
  assert.match(out, /rotate\(90deg\) scale\(1, -1\)/);
  assert.match(out, /sb-icon--sm extra/);
  assert.match(out, /data-testid="home-icon"/);
});

test("icon: label, custom paths, individual export", async () => {
  const labelled = await render(h(Icon, {
    paths: ["M4 12 L20 12"], label: "Divider", color: "teal",
  }));
  assert.match(labelled, /role="img"/);
  assert.match(labelled, /aria-label="Divider"/);
  assert.match(labelled, /stroke="teal"/);
  const individual = await render(h(HomeIcon, { label: "Home" }));
  assert.match(individual, /data-icon="home"/);
});

test("sidebar: item icon, initial fallback, collapsed tooltip", async () => {
  const groups = [{
    id: "main", label: "Main",
    items: [
      { id: "home", label: "Home", href: "#home", icon: "home", current: true },
      { id: "plain", label: "Plain", href: "#plain" },
    ],
  }];
  const expanded = await render(h(Sidebar, { label: "Primary", groups }));
  assert.match(expanded, /sb-sidebar__item-icon/);
  assert.match(expanded, /data-icon="home"/);
  assert.match(expanded, /sb-sidebar__item-initial" aria-hidden="true">P</);
  const collapsed = await render(h(Sidebar, {
    label: "Primary", groups, defaultCollapsed: true,
  }));
  assert.match(collapsed, /title="Home"/);
  assert.match(collapsed, /aria-label="Home"/);
});
