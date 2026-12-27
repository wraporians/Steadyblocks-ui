import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AspectRatio, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup, Kbd, KbdGroup, Typography,
} from "../dist/index.js";

test("aspect ratio reserves box, child fills, invalid ratio falls back", () => {
  const out = renderToStaticMarkup(h(AspectRatio, { ratio: 4 / 3 }, h("img", { src: "/x.jpg", alt: "Team" })));
  assert.match(out, /class="sb-aspect-ratio" style="aspect-ratio:1\.3333333333333333 \/ 1"/);
  assert.match(out, /alt="Team"/);
  const fallback = renderToStaticMarkup(h(AspectRatio, { ratio: 0 }, "media"));
  assert.match(fallback, /aspect-ratio:1\.7777777777777777 \/ 1/);
});

test("breadcrumb items: nav label, ol/li, aria-current page, hidden separators", () => {
  const out = renderToStaticMarkup(h(Breadcrumb, {
    items: [{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing", current: true }],
  }));
  assert.match(out, /<nav aria-label="Breadcrumb" class="sb-breadcrumb"><ol class="sb-breadcrumb__list">/);
  assert.match(out, /<li class="sb-breadcrumb__item"><a href="\/" class="sb-breadcrumb__link">Home<\/a><\/li>/);
  assert.match(out, /<li role="presentation" aria-hidden="true" class="sb-breadcrumb__separator">\/<\/li>/);
  assert.match(out, /<span aria-current="page" class="sb-breadcrumb__page">Billing<\/span>/);
  assert.doesNotMatch(out, /href="[^"]*"[^>]*>Billing/);
});

test("breadcrumb parts + collapsed trail keeps current page", () => {
  const parts = renderToStaticMarkup(h(Breadcrumb, { label: "You are here" },
    h(BreadcrumbList, null,
      h(BreadcrumbItem, null, h(BreadcrumbLink, { href: "/" }, "Home")),
      h(BreadcrumbSeparator, null, "›"),
      h(BreadcrumbItem, null, h(BreadcrumbEllipsis)),
      h(BreadcrumbSeparator),
      h(BreadcrumbItem, null, h(BreadcrumbPage, null, "Current")))));
  assert.match(parts, /aria-label="You are here"/);
  assert.match(parts, /sb-breadcrumb__ellipsis"><span aria-hidden="true">…<\/span><span class="sb-sr-only">More pages<\/span>/);
  const collapsed = renderToStaticMarkup(h(Breadcrumb, {
    maxItems: 4,
    items: ["Home", "Projects", "Steadyblocks", "Settings", "Billing", "Invoices"]
      .map((label, i) => ({ label, href: `/${i}`, current: label === "Invoices" })),
  }));
  assert.match(collapsed, /More pages/);
  assert.doesNotMatch(collapsed, />Settings</);
  assert.match(collapsed, /aria-current="page"[^>]*>Invoices/);
});

test("button group role/label/orientation, children keep semantics", () => {
  const out = renderToStaticMarkup(h(ButtonGroup, { label: "Text alignment" },
    h(Button, { variant: "secondary" }, "Left"), h(Button, { variant: "secondary", disabled: true }, "Right")));
  assert.match(out, /role="group" aria-label="Text alignment" class="sb-button-group sb-button-group--horizontal" data-orientation="horizontal"/);
  assert.match(out, /<button[^>]*disabled=""/);
  const vertical = renderToStaticMarkup(h(ButtonGroup, { label: "View", orientation: "vertical" },
    h(Button, null, "List")));
  assert.match(vertical, /class="sb-button-group sb-button-group--vertical" data-orientation="vertical"/);
});

test("kbd semantic element, sizes, group; never interactive", () => {
  const out = renderToStaticMarkup(h(KbdGroup, null,
    h(Kbd, { "aria-label": "Command" }, "⌘"), h("span", { "aria-hidden": "true" }, "+"), h(Kbd, { size: "lg" }, "K")));
  assert.match(out, /<span class="sb-kbd-group"><kbd aria-label="Command" class="sb-kbd sb-kbd--md" data-size="md">⌘<\/kbd>/);
  assert.match(out, /<kbd class="sb-kbd sb-kbd--lg" data-size="lg">K<\/kbd>/);
  assert.doesNotMatch(out, /<button|<a /);
});

test("typography variant picks semantic element, as decouples level", () => {
  assert.match(renderToStaticMarkup(h(Typography, { variant: "h1" }, "Title")), /<h1 class="sb-typography sb-typography--h1" data-variant="h1">Title<\/h1>/);
  assert.match(renderToStaticMarkup(h(Typography, { variant: "h2", as: "h3" }, "Section")), /<h3 class="sb-typography sb-typography--h2"/);
  assert.match(renderToStaticMarkup(h(Typography, null, "Body")), /<p class="sb-typography sb-typography--body"/);
  assert.match(renderToStaticMarkup(h(Typography, { variant: "muted" }, "Note")), /<p class="sb-typography sb-typography--muted"/);
  assert.match(renderToStaticMarkup(h(Typography, { variant: "small" }, "Caption")), /<small class="sb-typography sb-typography--small"/);
  assert.match(renderToStaticMarkup(h(Typography, { variant: "code" }, "npm test")), /<code class="sb-typography sb-typography--code"/);
});
