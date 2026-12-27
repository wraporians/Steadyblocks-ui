import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent,
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem,
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem,
  NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger,
  NavigationMenuContent, NavigationMenuLink,
  ToggleGroup, ToggleGroupItem,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("alert dialog: trigger aria, alertdialog role, explicit destructive confirm", async () => {
  const out = await render(h(AlertDialog, null, () => [
    h(AlertDialogTrigger, null, () => ["Delete project"]),
    h(AlertDialogContent, {
      title: "Delete this project?",
      description: "This permanently deletes the project and cannot be undone.",
      confirmLabel: "Delete project", variant: "destructive",
    }),
  ]));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(out, /role="alertdialog" aria-modal="true"/);
  assert.match(out, /sb-alert-dialog__title" id="[^"]+-title">Delete this project\?/);
  assert.match(out, /sb-alert-dialog__action--destructive" data-variant="destructive">Delete project/);
  assert.match(out, /sb-alert-dialog__cancel">Cancel/);
});

test("context menu: labelled trigger, menu roles, destructive", async () => {
  const out = await render(h(ContextMenu, { label: "Project actions", defaultOpen: true }, () => [
    h(ContextMenuTrigger, null, () => ["Right-click here"]),
    h(ContextMenuContent, null, () => [
      h(ContextMenuItem, null, () => ["Rename"]),
      h(ContextMenuItem, { variant: "destructive" }, () => ["Delete project"]),
    ]),
  ]));
  assert.match(out, /aria-label="Project actions" aria-haspopup="menu" aria-expanded="true"/);
  assert.match(out, /role="menu" aria-label="Project actions"/);
  assert.match(out, /role="menuitem" tabindex="-1" data-label="Rename"/);
  assert.match(out, /sb-context-menu__item--destructive/);
});

test("menubar: menubar role, roving tabindex, hidden menus", async () => {
  const out = await render(h(Menubar, { label: "Project commands" }, () => [
    h(MenubarMenu, { value: "file" }, () => [
      h(MenubarTrigger, null, () => ["File"]),
      h(MenubarContent, null, () => [h(MenubarItem, null, () => ["New"])]),
    ]),
    h(MenubarMenu, { value: "edit" }, () => [
      h(MenubarTrigger, null, () => ["Edit"]),
      h(MenubarContent, null, () => [h(MenubarItem, null, () => ["Undo"])]),
    ]),
  ]));
  assert.match(out, /role="menubar" aria-label="Project commands"/);
  assert.match(out, /data-sb-menubar-trigger="file"[^>]*aria-expanded="false"[^>]*tabindex="0"/);
  assert.match(out, /data-sb-menubar-trigger="edit"[^>]*tabindex="-1"/);
  assert.match(out, /role="menu"[^>]*hidden/);
});

test("navigation menu: nav landmark, expanded trigger, links, current page", async () => {
  const out = await render(h(NavigationMenu, { label: "Main", defaultValue: "products" }, () => [
    h(NavigationMenuList, null, () => [
      h(NavigationMenuItem, { value: "products" }, () => [
        h(NavigationMenuTrigger, null, () => ["Products"]),
        h(NavigationMenuContent, null, () => [
          h(NavigationMenuLink, { href: "/steadyblocks", active: true }, () => ["Steadyblocks"]),
        ]),
      ]),
      h(NavigationMenuItem, null, () => [
        h(NavigationMenuLink, { href: "/docs" }, () => ["Docs"]),
      ]),
    ]),
  ]));
  assert.match(out, /<nav aria-label="Main"/);
  assert.match(out, /aria-expanded="true"/);
  assert.match(out, /href="\/steadyblocks" aria-current="page"/);
  assert.match(out, /href="\/docs" class="sb-navigation-menu__link">Docs/);
});

test("toggle group: group label, pressed states, roving tabindex", async () => {
  const out = await render(h(ToggleGroup,
    { label: "Text alignment", modelValue: "center" }, () => [
      h(ToggleGroupItem, { value: "left" }, () => ["Left"]),
      h(ToggleGroupItem, { value: "center" }, () => ["Center"]),
    ]));
  assert.match(out, /role="group" aria-label="Text alignment"[^>]*data-type="single"/);
  assert.match(out, /data-sb-toggle-group-item="left"[^>]*aria-pressed="false"[^>]*tabindex="0"/);
  assert.match(out, /data-sb-toggle-group-item="center"[^>]*aria-pressed="true"[^>]*tabindex="-1"/);
  const multiple = await render(h(ToggleGroup,
    { label: "Formatting", type: "multiple", modelValue: ["bold", "italic"] }, () => [
      h(ToggleGroupItem, { value: "bold" }, () => ["Bold"]),
      h(ToggleGroupItem, { value: "italic" }, () => ["Italic"]),
      h(ToggleGroupItem, { value: "underline" }, () => ["Underline"]),
    ]));
  assert.equal((multiple.match(/aria-pressed="true"/g) ?? []).length, 2);
});
