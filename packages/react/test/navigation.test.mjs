import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent,
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem,
  ContextMenuLabel, ContextMenuSeparator,
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem,
  NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger,
  NavigationMenuContent, NavigationMenuLink,
  ToggleGroup, ToggleGroupItem,
} from "../dist/index.js";

test("alert dialog: trigger aria, alertdialog role, title/description, explicit confirm", () => {
  const out = renderToStaticMarkup(h(AlertDialog, null,
    h(AlertDialogTrigger, null, "Delete project"),
    h(AlertDialogContent, {
      title: "Delete this project?",
      description: "This permanently deletes the project and cannot be undone.",
      confirmLabel: "Delete project", variant: "destructive",
    })));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false" aria-controls="[^"]+-content"/);
  assert.match(out, /role="alertdialog" aria-modal="true" tabindex="-1" aria-labelledby="[^"]+-title" aria-describedby="[^"]+-description"/);
  assert.match(out, /<h2 class="sb-alert-dialog__title" id="[^"]+-title">Delete this project\?<\/h2>/);
  assert.match(out, /sb-alert-dialog__description" id="[^"]+-description">This permanently deletes/);
  assert.match(out, /sb-alert-dialog__content--md sb-alert-dialog__content--destructive/);
  assert.match(out, /sb-alert-dialog__cancel">Cancel<\/button>/);
  assert.match(out, /sb-alert-dialog__action sb-alert-dialog__action--destructive" data-variant="destructive">Delete project<\/button>/);
});

test("context menu: labelled trigger region, menu/menuitem roles, destructive + disabled", () => {
  const out = renderToStaticMarkup(h(ContextMenu, { label: "Project actions", defaultOpen: true },
    h(ContextMenuTrigger, null, "Right-click here"),
    h(ContextMenuContent, null,
      h(ContextMenuLabel, null, "Project"),
      h(ContextMenuItem, null, "Rename"),
      h(ContextMenuItem, { disabled: true }, "Duplicate"),
      h(ContextMenuSeparator),
      h(ContextMenuItem, { variant: "destructive" }, "Delete project"))));
  assert.match(out, /tabindex="0" class="sb-context-menu__trigger" aria-label="Project actions" aria-haspopup="menu" aria-expanded="true"/);
  assert.match(out, /role="menu" aria-label="Project actions"/);
  assert.match(out, /role="menuitem" tabindex="-1" data-label="Rename"/);
  assert.match(out, /data-label="Duplicate" data-variant="default" disabled=""/);
  assert.match(out, /sb-context-menu__item--destructive/);
  const closed = renderToStaticMarkup(h(ContextMenu, { label: "Project actions" },
    h(ContextMenuTrigger, null, "Area"),
    h(ContextMenuContent, null, h(ContextMenuItem, null, "Rename"))));
  assert.match(closed, /aria-expanded="false"/);
  assert.match(closed, /hidden=""/);
});

test("menubar: menubar/menu roles, roving tabindex, expanded state", () => {
  const out = renderToStaticMarkup(h(Menubar, { label: "Project commands" },
    h(MenubarMenu, { value: "file" },
      h(MenubarTrigger, null, "File"),
      h(MenubarContent, null,
        h(MenubarItem, null, "New"),
        h(MenubarItem, { variant: "destructive" }, "Delete project"))),
    h(MenubarMenu, { value: "edit" },
      h(MenubarTrigger, null, "Edit"),
      h(MenubarContent, null, h(MenubarItem, null, "Undo")))));
  assert.match(out, /role="menubar" aria-label="Project commands" aria-orientation="horizontal"/);
  assert.match(out, /role="menuitem" id="[^"]+-file-trigger" data-sb-menubar-trigger="file"[^>]*aria-haspopup="menu" aria-expanded="false" aria-controls="[^"]+-file-content" tabindex="0"/);
  assert.match(out, /data-sb-menubar-trigger="edit"[^>]*tabindex="-1"/);
  assert.match(out, /role="menu" aria-labelledby="[^"]+-file-trigger" data-sb-menubar-content="file" hidden=""/);
  assert.match(out, /sb-menubar__item--destructive/);
});

test("navigation menu: nav landmark, disclosure trigger, real links, current page", () => {
  const out = renderToStaticMarkup(h(NavigationMenu, { label: "Main", defaultValue: "products" },
    h(NavigationMenuList, null,
      h(NavigationMenuItem, { value: "products" },
        h(NavigationMenuTrigger, null, "Products"),
        h(NavigationMenuContent, null,
          h("ul", null,
            h("li", null, h(NavigationMenuLink, { href: "/steadyblocks", active: true }, "Steadyblocks")),
            h("li", null, h(NavigationMenuLink, { href: "/orbit" }, "Orbit Forge"))))),
      h(NavigationMenuItem, null,
        h(NavigationMenuLink, { href: "/docs" }, "Docs")))));
  assert.match(out, /<nav aria-label="Main" data-orientation="horizontal" class="sb-navigation-menu sb-navigation-menu--horizontal">/);
  assert.match(out, /aria-expanded="true" aria-controls="[^"]+-products-content"/);
  assert.match(out, /data-sb-nav-content="products" role="group" aria-labelledby="[^"]+-products-trigger" data-state="open"/);
  assert.match(out, /<a href="\/steadyblocks" aria-current="page" data-active="true" class="sb-navigation-menu__link sb-navigation-menu__link--active">Steadyblocks<\/a>/);
  assert.match(out, /<a href="\/docs" class="sb-navigation-menu__link">Docs<\/a>/);
});

test("toggle group: group label, single pressed, roving tabindex, disabled", () => {
  const single = renderToStaticMarkup(h(ToggleGroup,
    { label: "Text alignment", value: "center" },
    h(ToggleGroupItem, { value: "left" }, "Left"),
    h(ToggleGroupItem, { value: "center" }, "Center"),
    h(ToggleGroupItem, { value: "right", disabled: true }, "Right")));
  assert.match(single, /role="group" aria-label="Text alignment" data-type="single"/);
  assert.match(single, /data-sb-toggle-group-item="left"[^>]*aria-pressed="false" data-state="off" tabindex="0"/);
  assert.match(single, /data-sb-toggle-group-item="center"[^>]*aria-pressed="true" data-state="on" tabindex="-1"/);
  assert.match(single, /data-sb-toggle-group-item="right"[^>]*disabled=""/);
  const multiple = renderToStaticMarkup(h(ToggleGroup,
    { label: "Formatting", type: "multiple", value: ["bold", "italic"], variant: "outline" },
    h(ToggleGroupItem, { value: "bold" }, "Bold"),
    h(ToggleGroupItem, { value: "italic" }, "Italic"),
    h(ToggleGroupItem, { value: "underline" }, "Underline")));
  assert.match(multiple, /data-type="multiple"/);
  assert.equal((multiple.match(/aria-pressed="true"/g) ?? []).length, 2);
  assert.match(multiple, /sb-toggle-group--outline/);
});
