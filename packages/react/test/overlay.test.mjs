import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Popover, PopoverTrigger, PopoverContent, PopoverClose,
  Tooltip, TooltipTrigger, TooltipContent,
  HoverCard, HoverCardTrigger, HoverCardContent,
  Sheet, SheetTrigger, SheetContent, SheetClose,
  Drawer, DrawerTrigger, DrawerContent, DrawerClose, Button,
} from "../dist/index.js";

test("popover trigger haspopup/expanded/controls, content dialog labelled by trigger", () => {
  const closed = renderToStaticMarkup(h(Popover, null,
    h(PopoverTrigger, null, "Filters"),
    h(PopoverContent, null, h("p", null, "Filter options"))));
  assert.match(closed, /aria-haspopup="dialog" aria-expanded="false" aria-controls="[^"]+-content"/);
  assert.match(closed, /role="dialog" aria-labelledby="[^"]+-trigger" hidden=""/);
  assert.match(closed, /wc-popover__content wc-overlay--bottom wc-overlay--align-center/);
  const open = renderToStaticMarkup(h(Popover, { open: true, side: "top", align: "start" },
    h(PopoverTrigger, null, "Filters"),
    h(PopoverContent, null, h(PopoverClose, null, "Done"))));
  assert.match(open, /aria-expanded="true"/);
  assert.doesNotMatch(open, /role="dialog"[^>]*hidden/);
  assert.match(open, /wc-overlay--top wc-overlay--align-start/);
  assert.match(open, />Done<\/button>/);
});

test("tooltip role=tooltip, describedby wiring, hidden while closed", () => {
  const out = renderToStaticMarkup(h(Tooltip, { open: true },
    h(TooltipTrigger, { "aria-label": "Save" }, "💾"),
    h(TooltipContent, null, "Save changes")));
  assert.match(out, /aria-describedby="[^"]+-content"/);
  assert.match(out, /role="tooltip"/);
  assert.match(out, /wc-tooltip__content wc-overlay--top/);
  assert.match(out, />Save changes<\/div>/);
  const closed = renderToStaticMarkup(h(Tooltip, null,
    h(TooltipTrigger, null, "Save"), h(TooltipContent, null, "Save changes")));
  assert.match(closed, /role="tooltip" hidden=""/);
});

test("hover card trigger link/button, expanded/controls, content dialog", () => {
  const link = renderToStaticMarkup(h(HoverCard, { open: true },
    h(HoverCardTrigger, { href: "/people/suraj" }, "@suraj"),
    h(HoverCardContent, null, h("p", null, "Senior Experience Engineer"))));
  assert.match(link, /<a[^>]*aria-expanded="true"[^>]*href="\/people\/suraj"/);
  assert.match(link, /role="dialog" aria-labelledby=/);
  const button = renderToStaticMarkup(h(HoverCard, null,
    h(HoverCardTrigger, null, "Preview"), h(HoverCardContent, null, "Card")));
  assert.match(button, /<button[^>]*aria-expanded="false"/);
  assert.match(button, /role="dialog"[^>]*hidden=""/);
});

test("sheet modal dialog semantics, side variant, title/description/footer/close", () => {
  const out = renderToStaticMarkup(h(Sheet, { side: "left" },
    h(SheetTrigger, null, "Open filters"),
    h(SheetContent, {
      title: "Filters", description: "Narrow the list.",
      footer: h(SheetClose, null, "Apply"),
    }, h("p", null, "Filter body"))));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false" aria-controls="[^"]+-content"/);
  assert.match(out, /<dialog[^>]*class="wc-sheet__content wc-sheet__content--left"[^>]*data-side="left"/);
  assert.match(out, /aria-modal="true" tabindex="-1" aria-labelledby="[^"]+-content-title" aria-describedby="[^"]+-content-description"/);
  assert.match(out, /<h2 class="wc-sheet__title"[^>]*>Filters<\/h2>/);
  assert.match(out, /aria-label="Close sheet"/);
  assert.match(out, /wc-sheet__footer/);
  assert.match(out, />Apply<\/button>/);
});

test("drawer bottom default, visual-only handle, side override", () => {
  const out = renderToStaticMarkup(h(Drawer, null,
    h(DrawerTrigger, null, "Actions"),
    h(DrawerContent, { title: "Actions", footer: h(DrawerClose, null, "Cancel") },
      h(Button, null, "Share"))));
  assert.match(out, /class="wc-drawer__content wc-drawer__content--bottom"/);
  assert.match(out, /<div class="wc-drawer__handle" aria-hidden="true"><\/div>/);
  assert.match(out, /aria-modal="true"/);
  assert.match(out, /aria-label="Close drawer"/);
  const right = renderToStaticMarkup(h(Drawer, { side: "right" },
    h(DrawerTrigger, null, "Menu"), h(DrawerContent, { title: "Menu" }, "Links")));
  assert.match(right, /wc-drawer__content--right/);
});
