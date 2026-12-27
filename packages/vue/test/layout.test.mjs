import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  AspectRatio, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup, Kbd, KbdGroup, Typography,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("aspect ratio reserves box, invalid ratio falls back", async () => {
  const out = await render(h(AspectRatio, { ratio: 1 }, () => h("img", { src: "/x.jpg", alt: "Team" })));
  assert.match(out, /class="sb-aspect-ratio" style="aspect-ratio:1 \/ 1"/);
  assert.match(out, /alt="Team"/);
  const fallback = await render(h(AspectRatio, { ratio: -1 }, () => "media"));
  assert.match(fallback, /aspect-ratio:1\.7777777777777777 \/ 1/);
});

test("breadcrumb items: nav label, ol/li, aria-current page, hidden separators", async () => {
  const out = await render(h(Breadcrumb, {
    items: [{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing", current: true }],
  }));
  assert.match(out, /<nav aria-label="Breadcrumb" class="sb-breadcrumb"><ol class="sb-breadcrumb__list">/);
  assert.match(out, /<a href="\/" class="sb-breadcrumb__link">Home<\/a>/);
  assert.match(out, /aria-hidden="true" class="sb-breadcrumb__separator">\/<\/li>/);
  assert.match(out, /<span aria-current="page" class="sb-breadcrumb__page">Billing<\/span>/);
});

test("breadcrumb parts + collapsed trail keeps current page", async () => {
  const parts = await render(h(Breadcrumb, { label: "You are here" }, () =>
    h(BreadcrumbList, null, () => [
      h(BreadcrumbItem, null, () => h(BreadcrumbLink, { href: "/" }, () => "Home")),
      h(BreadcrumbSeparator, null, () => "›"),
      h(BreadcrumbItem, null, () => h(BreadcrumbEllipsis)),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, () => h(BreadcrumbPage, null, () => "Current")),
    ])));
  assert.match(parts, /aria-label="You are here"/);
  assert.match(parts, /More pages/);
  const collapsed = await render(h(Breadcrumb, {
    maxItems: 4,
    items: ["Home", "Projects", "Steadyblocks", "Settings", "Billing", "Invoices"]
      .map((label, i) => ({ label, href: `/${i}`, current: label === "Invoices" })),
  }));
  assert.doesNotMatch(collapsed, />Settings</);
  assert.match(collapsed, /aria-current="page"[^>]*>Invoices/);
});

test("button group role/label/orientation", async () => {
  const out = await render(h(ButtonGroup, { label: "Text alignment" }, () => [
    h(Button, { variant: "secondary" }, () => "Left"),
    h(Button, { variant: "secondary", disabled: true }, () => "Right"),
  ]));
  assert.match(out, /role="group" aria-label="Text alignment" aria-orientation="horizontal" class="sb-button-group sb-button-group--horizontal"/);
  const vertical = await render(h(ButtonGroup, { label: "View", orientation: "vertical" }, () => h(Button, null, () => "List")));
  assert.match(vertical, /sb-button-group--vertical/);
});

test("kbd semantic element, sizes, group", async () => {
  const out = await render(h(KbdGroup, null, () => [
    h(Kbd, { "aria-label": "Command" }, () => "⌘"),
    h("span", { "aria-hidden": "true" }, "+"),
    h(Kbd, { size: "sm" }, () => "K"),
  ]));
  assert.match(out, /<span class="sb-kbd-group"><kbd aria-label="Command" class="sb-kbd sb-kbd--md" data-size="md">⌘<\/kbd>/);
  assert.match(out, /<kbd class="sb-kbd sb-kbd--sm" data-size="sm">K<\/kbd>/);
});

test("typography variant picks semantic element, as decouples level", async () => {
  assert.match(await render(h(Typography, { variant: "h1" }, () => "Title")), /<h1 class="sb-typography sb-typography--h1"/);
  assert.match(await render(h(Typography, { variant: "h2", as: "h3" }, () => "Section")), /<h3 class="sb-typography sb-typography--h2"/);
  assert.match(await render(h(Typography, null, () => "Body")), /<p class="sb-typography sb-typography--body"/);
  assert.match(await render(h(Typography, { variant: "code" }, () => "npm test")), /<code class="sb-typography sb-typography--code"/);
});
