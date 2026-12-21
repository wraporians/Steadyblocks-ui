import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Popover, PopoverTrigger, PopoverContent,
  Tooltip, TooltipTrigger, TooltipContent,
  HoverCard, HoverCardTrigger, HoverCardContent,
  Sheet, SheetTrigger, SheetContent,
  Drawer, DrawerTrigger, DrawerContent,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("popover trigger haspopup/expanded/controls, content dialog", async () => {
  const out = await render(h(Popover, { open: true, side: "top" }, () => [
    h(PopoverTrigger, null, () => "Filters"),
    h(PopoverContent, null, () => "Filter options"),
  ]));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="true" aria-controls="[^"]+-content"/);
  assert.match(out, /role="dialog" aria-labelledby="[^"]+-trigger"/);
  assert.match(out, /wc-popover__content wc-overlay--top/);
});

test("tooltip role=tooltip and describedby", async () => {
  const out = await render(h(Tooltip, null, () => [
    h(TooltipTrigger, { "aria-label": "Save" }, () => "Save"),
    h(TooltipContent, null, () => "Save changes"),
  ]));
  assert.match(out, /aria-describedby="[^"]+-content"/);
  assert.match(out, /role="tooltip" hidden/);
});

test("hover card link trigger and content", async () => {
  const out = await render(h(HoverCard, { open: true }, () => [
    h(HoverCardTrigger, { href: "/people/suraj" }, () => "@suraj"),
    h(HoverCardContent, null, () => "Senior Experience Engineer"),
  ]));
  assert.match(out, /href="\/people\/suraj"/);
  assert.match(out, /aria-expanded="true"/);
  assert.match(out, /role="dialog"/);
});

test("sheet and drawer modal dialog semantics and sides", async () => {
  const sheet = await render(h(Sheet, { side: "left" }, () => [
    h(SheetTrigger, null, () => "Open filters"),
    h(SheetContent, { title: "Filters", description: "Narrow the list." }, () => "Body"),
  ]));
  assert.match(sheet, /<dialog[^>]*wc-sheet__content--left/);
  assert.match(sheet, /aria-modal="true" aria-labelledby="[^"]+-title"/);
  assert.match(sheet, /aria-label="Close sheet"/);
  const drawer = await render(h(Drawer, null, () => [
    h(DrawerTrigger, null, () => "Actions"),
    h(DrawerContent, { title: "Actions" }, () => "Share"),
  ]));
  assert.match(drawer, /wc-drawer__content--bottom/);
  assert.match(drawer, /wc-drawer__handle" aria-hidden="true"/);
  assert.match(drawer, /aria-label="Close drawer"/);
});
