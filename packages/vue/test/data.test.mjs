import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  Select, Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  Pagination, PaginationContent, PaginationItem, PaginationLink,
  PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("dropdown menu: trigger aria, menu roles, destructive", async () => {
  const out = await render(h(DropdownMenu, { defaultOpen: true }, () => [
    h(DropdownMenuTrigger, null, () => ["Actions"]),
    h(DropdownMenuContent, null, () => [
      h(DropdownMenuItem, null, () => ["Rename"]),
      h(DropdownMenuItem, { variant: "destructive" }, () => ["Delete project"]),
    ]),
  ]));
  assert.match(out, /aria-haspopup="menu" aria-expanded="true"/);
  assert.match(out, /role="menu"/);
  assert.match(out, /role="menuitem" tabindex="-1" data-label="Rename"/);
  assert.match(out, /sb-dropdown-menu__item--destructive/);
});

test("select: combobox/listbox, grouped options, selected", async () => {
  const options = [
    { value: "in", label: "India", group: "Asia" },
    { value: "sg", label: "Singapore", group: "Asia", disabled: true },
  ];
  const out = await render(h(Select, {
    label: "Country", placeholder: "Choose", options, modelValue: "in", required: true,
  }));
  assert.match(out, /role="combobox" aria-haspopup="listbox" aria-expanded="false"/);
  assert.match(out, /sb-select__value">India<\/span>/);
  assert.match(out, /role="listbox"/);
  assert.match(out, /role="option" aria-selected="true"/);
  assert.match(out, /aria-disabled="true"/);
});

test("table: caption, scope, aria-sort, selected row", async () => {
  const out = await render(h(Table, { caption: "Projects", striped: true }, () => [
    h(TableHeader, null, () => [h(TableRow, null, () => [
      h(TableHead, { sortDirection: "descending" }, () => ["Name"]),
    ])]),
    h(TableBody, null, () => [
      h(TableRow, { selected: true }, () => [h(TableCell, null, () => ["Steadyblocks"])]),
    ]),
  ]));
  assert.match(out, /<caption class="sb-table__caption">Projects<\/caption>/);
  assert.match(out, /scope="col"[^>]*aria-sort="descending"/);
  assert.match(out, /data-selected="true"/);
});

test("pagination + scroll area", async () => {
  const out = await render(h(Pagination, { "aria-label": "Results pages" }, () => [
    h(PaginationContent, null, () => [
      h(PaginationItem, null, () => [h(PaginationPrevious, { page: 1, totalPages: 9 })]),
      h(PaginationItem, null, () => [h(PaginationLink, { page: 1, current: true })]),
      h(PaginationItem, null, () => [h(PaginationEllipsis)]),
      h(PaginationItem, null, () => [h(PaginationNext, { page: 1, totalPages: 9 })]),
    ]),
  ]));
  assert.match(out, /<nav aria-label="Results pages"/);
  assert.match(out, /aria-label="Current page, page 1" aria-current="page"/);
  assert.match(out, /disabled/);
  const scroll = await render(h(ScrollArea,
    { label: "Release notes", maxHeight: 240 }, () => ["Notes"]));
  assert.match(scroll, /role="region" aria-label="Release notes" tabindex="0"/);
  assert.match(scroll, /sb-scroll-area--vertical/);
});
