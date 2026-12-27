import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Direction, DirectionProvider, Empty, Item, ItemGroup, Marker, Toast,
  ToastProvider, ToastViewport,
} from "../dist/index.js";

test("empty: status region, heading, description, action button/link", () => {
  const out = renderToStaticMarkup(h(Empty, {
    variant: "outline", icon: "○", title: "No projects yet",
    description: "Create your first project.",
    actionLabel: "Create project", onAction: () => {},
  }));
  assert.match(out, /role="status" aria-labelledby="[^"]+-title" aria-describedby="[^"]+-description"/);
  assert.match(out, /<h2 id="[^"]+-title" class="sb-empty__title">No projects yet<\/h2>/);
  assert.match(out, /sb-empty__icon" aria-hidden="true"/);
  assert.match(out, /<button type="button" class="sb-empty__action-button">Create project<\/button>/);
  const link = renderToStaticMarkup(h(Empty, {
    headingLevel: 3, title: "No results", actionLabel: "Clear filters", href: "#clear",
  }));
  assert.match(link, /<h3 /);
  assert.match(link, /<a class="sb-empty__action-button" href="#clear">Clear filters<\/a>/);
});

test("item: list semantics, link/button/static, selected text cue", () => {
  const out = renderToStaticMarkup(h(ItemGroup, { label: "Projects" },
    h(Item, {
      variant: "outline", title: "Steadyblocks", description: "Components",
      href: "/steadyblocks", selected: true,
      actions: h("button", { type: "button" }, "Select"),
    }),
    h(Item, { title: "Orbit Forge", onClick: () => {}, selected: false }),
    h(Item, { title: "Archived", description: "Static" }),
    h(Item, { title: "Locked", href: "/locked", disabled: true })));
  assert.match(out, /<ul aria-label="Projects" class="sb-item-group">/);
  assert.match(out, /<li data-variant="outline" data-size="md" data-selected="true"/);
  assert.match(out, /<a class="sb-item__main sb-item__main--link" href="\/steadyblocks" aria-current="true">/);
  assert.match(out, /✓ Selected/);
  assert.match(out, /<div class="sb-item__actions"><button type="button">Select<\/button><\/div>/);
  assert.match(out, /<button type="button" class="sb-item__main sb-item__main--button" aria-pressed="false">/);
  assert.match(out, /<div class="sb-item__main sb-item__main--static">/);
  assert.match(out, /aria-disabled="true"/);
  assert.doesNotMatch(out, /href="\/locked"/);
});

test("marker: label text visible, glyph hidden", () => {
  const out = renderToStaticMarkup(h(Marker, { variant: "warning", label: "Overdue" }));
  assert.match(out, /class="sb-marker sb-marker--warning sb-marker--md"/);
  assert.match(out, /sb-marker__icon" aria-hidden="true">!/);
  assert.match(out, /sb-marker__label">Overdue<\/span>/);
});

test("direction: dir attribute, data-direction, alias", () => {
  const out = renderToStaticMarkup(h(DirectionProvider, { dir: "rtl", lang: "ar" },
    h("p", null, "مرحبا")));
  assert.match(out, /dir="rtl" data-direction="rtl" class="sb-direction sb-direction--rtl"/);
  assert.match(out, /lang="ar"/);
  const alias = renderToStaticMarkup(h(Direction, { dir: "ltr" }, "Hello"));
  assert.match(alias, /dir="ltr"/);
});

test("toast: live roles, dismiss label, action, persistent, viewport", () => {
  const out = renderToStaticMarkup(h(ToastViewport, { position: "top-end" },
    h(Toast, {
      title: "Project saved", variant: "success", onDismiss: () => {},
    }),
    h(Toast, {
      title: "Upload failed", description: "Retry.", variant: "danger",
      duration: 0, actionLabel: "Retry", onAction: () => {}, onDismiss: () => {},
    })));
  assert.match(out, /role="region" aria-label="Notifications" data-position="top-end"/);
  assert.match(out, /role="status" aria-live="polite" aria-atomic="true" data-variant="success"/);
  assert.match(out, /role="alert" aria-live="assertive" aria-atomic="true" data-variant="danger" data-persistent="true"/);
  assert.match(out, /aria-label="Dismiss notification: Project saved"/);
  assert.match(out, /aria-label="Dismiss notification: Upload failed"/);
  assert.match(out, /<button type="button" class="sb-toast__action">Retry<\/button>/);
  const provider = renderToStaticMarkup(h(ToastProvider, { maxToasts: 2 },
    h("p", null, "App")));
  assert.match(provider, /data-queued-count="0"/);
  assert.match(provider, /sb-toast-viewport--bottom-end/);
});
