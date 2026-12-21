import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, Select, Table, TableHeader, TableBody,
  TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem,
  PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea,
} from "../dist/index.js";
import { paginationRange } from "../../core/dist/index.js";

test("dropdown menu: trigger aria, menu/menuitem roles, destructive + disabled", () => {
  const out = renderToStaticMarkup(h(DropdownMenu, { defaultOpen: true },
    h(DropdownMenuTrigger, null, "Actions"),
    h(DropdownMenuContent, null,
      h(DropdownMenuLabel, null, "Project"),
      h(DropdownMenuItem, null, "Rename"),
      h(DropdownMenuItem, { disabled: true }, "Duplicate"),
      h(DropdownMenuSeparator),
      h(DropdownMenuItem, { variant: "destructive" }, "Delete project"))));
  assert.match(out, /aria-haspopup="menu" aria-expanded="true" aria-controls="[^"]+-content"/);
  assert.match(out, /role="menu" aria-labelledby="[^"]+-trigger"/);
  assert.match(out, /role="menuitem" tabindex="-1" data-label="Rename"/);
  assert.match(out, /data-label="Duplicate" data-variant="default" disabled=""/);
  assert.match(out, /wc-dropdown-menu__item--destructive/);
  const closed = renderToStaticMarkup(h(DropdownMenu, null,
    h(DropdownMenuTrigger, null, "Actions"),
    h(DropdownMenuContent, null, h(DropdownMenuItem, null, "Rename"))));
  assert.match(closed, /aria-expanded="false"/);
  assert.match(closed, /hidden=""/);
});

test("select: combobox/listbox, label, grouped options, selected + disabled", () => {
  const options = [
    { value: "in", label: "India", group: "Asia" },
    { value: "sg", label: "Singapore", group: "Asia", disabled: true },
    { value: "us", label: "United States", group: "Americas" },
  ];
  const out = renderToStaticMarkup(h(Select, {
    label: "Country", placeholder: "Choose a country", options, value: "in",
    required: true, description: "Where you live.", name: "country",
  }));
  assert.match(out, /<label class="wc-field__label" id="[^"]+-label" for="[^"]+-trigger">Country/);
  assert.match(out, /role="combobox" aria-haspopup="listbox" aria-expanded="false"/);
  assert.match(out, /aria-describedby="[^"]+-description"/);
  assert.match(out, /<span class="wc-select__value">India<\/span>/);
  assert.match(out, /role="listbox" aria-labelledby="[^"]+-label" hidden=""/);
  assert.match(out, /role="group" aria-label="Asia"/);
  assert.match(out, /role="option" aria-selected="true"/);
  assert.match(out, /aria-selected="false" aria-disabled="true"/);
  assert.match(out, /<input type="hidden" name="country" value="in"\/>/);
  const empty = renderToStaticMarkup(h(Select, {
    label: "Country", placeholder: "Choose a country", options,
    error: "Choose one.",
  }));
  assert.match(empty, /data-placeholder="true">Choose a country<\/span>/);
  assert.match(empty, /aria-invalid="true"/);
  assert.match(empty, /role="alert">Choose one\./);
});

test("table: caption, scope, aria-sort, selected row, striped density", () => {
  const out = renderToStaticMarkup(h(Table, { caption: "Projects", size: "sm", striped: true },
    h(TableHeader, null, h(TableRow, null,
      h(TableHead, { sortDirection: "ascending" }, "Name"),
      h(TableHead, null, "Status"))),
    h(TableBody, null,
      h(TableRow, { selected: true },
        h(TableCell, null, "Wrapcraft"), h(TableCell, null, "Active")),
      h(TableRow, null, h(TableCell, null, "Orbit"), h(TableCell, null, "Paused")))));
  assert.match(out, /wc-table__wrapper/);
  assert.match(out, /<caption class="wc-table__caption">Projects<\/caption>/);
  assert.match(out, /wc-table wc-table--sm wc-table--striped/);
  assert.match(out, /scope="col" class="wc-table__head" aria-sort="ascending"/);
  assert.match(out, /aria-label="Sort by Name, currently ascending"/);
  assert.match(out, /data-selected="true" aria-selected="true"/);
});

test("pagination: nav label, current page, disabled ends, ellipsis hidden", () => {
  const page = 5; const total = 10;
  const out = renderToStaticMarkup(h(Pagination, { "aria-label": "Results pages" },
    h(PaginationContent, null,
      h(PaginationItem, null, h(PaginationPrevious, { page, totalPages: total })),
      ...paginationRange(page, total).map((item, i) =>
        h(PaginationItem, { key: i }, item === "ellipsis"
          ? h(PaginationEllipsis)
          : h(PaginationLink, { page: item, current: item === page }))),
      h(PaginationItem, null, h(PaginationNext, { page, totalPages: total })))));
  assert.match(out, /<nav aria-label="Results pages" class="wc-pagination wc-pagination--md"/);
  assert.match(out, /aria-label="Previous page"/);
  assert.match(out, /aria-label="Current page, page 5" aria-current="page"/);
  assert.match(out, /aria-label="Page 10"/);
  assert.match(out, /wc-pagination__ellipsis" aria-hidden="true"|aria-hidden="true" class="wc-pagination__ellipsis"/);
  const first = renderToStaticMarkup(h(Pagination, null, h(PaginationContent, null,
    h(PaginationItem, null, h(PaginationPrevious, { page: 1, totalPages: 3 })),
    h(PaginationItem, null, h(PaginationNext, { page: 3, totalPages: 3 })))));
  assert.equal((first.match(/disabled=""/g) ?? []).length, 2);
  const link = renderToStaticMarkup(h(PaginationLink, { page: 2, href: "/p2" }));
  assert.match(link, /<a href="\/p2"/);
});

test("scroll area: labelled focusable region, orientation, bounds", () => {
  const out = renderToStaticMarkup(h(ScrollArea,
    { label: "Release notes", maxHeight: 240 }, h("p", null, "Notes")));
  assert.match(out, /wc-scroll-area wc-scroll-area--vertical/);
  assert.match(out, /role="region" aria-label="Release notes" tabindex="0"/);
  assert.match(out, /max-height:240px/);
  const horizontal = renderToStaticMarkup(h(ScrollArea,
    { label: "Gallery", orientation: "horizontal", maxWidth: 320 }, "Cards"));
  assert.match(horizontal, /wc-scroll-area--horizontal/);
});
