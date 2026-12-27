import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Direction, DirectionProvider, Empty, Item, ItemGroup, Marker, Toast,
  ToastProvider, ToastViewport,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("empty: status region, heading, action", async () => {
  const out = await render(h(Empty, {
    variant: "outline", title: "No projects yet",
    description: "Create your first project.", actionLabel: "Create project",
  }, { icon: () => ["○"] }));
  assert.match(out, /role="status" aria-labelledby="[^"]+-title"/);
  assert.match(out, /<h2 id="[^"]+-title" class="sb-empty__title">No projects yet<\/h2>/);
  assert.match(out, /sb-empty__action-button">Create project<\/button>/);
});

test("item: list semantics, link/button/static, selected cue", async () => {
  const out = await render(h(ItemGroup, { label: "Projects" }, () => [
    h(Item, {
      variant: "outline", title: "Steadyblocks", href: "/steadyblocks", selected: true,
    }, { actions: () => [h("button", { type: "button" }, "Select")] }),
    h(Item, { title: "Orbit Forge", interactive: true, selected: false }),
    h(Item, { title: "Archived", description: "Static" }),
  ]));
  assert.match(out, /<ul aria-label="Projects" class="sb-item-group">/);
  assert.match(out, /href="\/steadyblocks" aria-current="true"/);
  assert.match(out, /✓ Selected/);
  assert.match(out, /sb-item__main--button" aria-pressed="false"/);
  assert.match(out, /sb-item__main--static/);
});

test("marker + direction", async () => {
  const marker = await render(h(Marker, { variant: "danger", label: "3 errors" }));
  assert.match(marker, /sb-marker--danger/);
  assert.match(marker, /sb-marker__label">3 errors<\/span>/);
  const dir = await render(h(DirectionProvider, { dir: "rtl", lang: "ar" },
    () => [h("p", null, "مرحبا")]));
  assert.match(dir, /dir="rtl" data-direction="rtl"/);
  const alias = await render(h(Direction, { dir: "ltr" }, () => ["Hello"]));
  assert.match(alias, /dir="ltr"/);
});

test("toast: live roles, dismiss label, viewport, provider", async () => {
  const out = await render(h(ToastViewport, { position: "bottom-start" }, () => [
    h(Toast, { title: "Project saved", variant: "success" }),
    h(Toast, {
      title: "Upload failed", variant: "danger", duration: 0,
      actionLabel: "Retry",
    }),
  ]));
  assert.match(out, /role="region" aria-label="Notifications" data-position="bottom-start"/);
  assert.match(out, /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(out, /role="alert" aria-live="assertive" aria-atomic="true"/);
  assert.match(out, /aria-label="Dismiss notification: Project saved"/);
  assert.match(out, /data-persistent="true"/);
  const provider = await render(h(ToastProvider, { maxToasts: 2 },
    () => [h("p", null, "App")]));
  assert.match(provider, /data-queued-count="0"/);
});
