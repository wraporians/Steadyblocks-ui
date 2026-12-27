import { h, ref } from "vue";
import {
  Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "../src/index.js";
import type { TableSortDirection } from "@steadyblocks/core";
const rows = [
  { name: "Steadyblocks", status: "Active" },
  { name: "Orbit Forge", status: "Paused" },
  { name: "Asphalt Rivals", status: "Prototype" },
];
const head = (sort?: TableSortDirection, onSort?: (d: TableSortDirection) => void) =>
  h(TableHeader, null, () => [h(TableRow, null, () => [
    h(TableHead, sort ? { sortDirection: sort, onSortChange: onSort } : null, () => ["Name"]),
    h(TableHead, null, () => ["Status"]),
  ])]);
const body = (data: typeof rows, selected = -1) =>
  h(TableBody, null, () => data.map((row, index) =>
    h(TableRow, { key: row.name, selected: index === selected }, () => [
      h(TableCell, null, () => [`${index === selected ? "✓ " : ""}${row.name}`]),
      h(TableCell, null, () => [row.status]),
    ])));
export default { title: "Components/Table", component: Table };
export const Default = () => h(Table, { caption: "Projects" }, () => [
  head(), body(rows),
  h(TableFooter, null, () => [h(TableRow, null, () => [
    h(TableCell, null, () => [`${rows.length} projects`]), h(TableCell),
  ])]),
]);
export const StripedSelected = () =>
  h(Table, { caption: "Projects (striped, one selected)", striped: true },
    () => [head(), body(rows, 0)]);
export const Sizes = () => h("div", { style: "display:grid;gap:16px" },
  (["sm", "md", "lg"] as const).map((size) =>
    h(Table, { key: size, caption: `Density ${size}`, size }, () => [head(), body(rows.slice(0, 1))])));
export const Sortable = () => {
  const direction = ref<TableSortDirection>("ascending");
  return () => {
    const sorted = [...rows].sort((a, b) => direction.value === "descending"
      ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));
    return h(Table, { caption: "Projects sorted by name" }, () => [
      head(direction.value, (next) => { direction.value = next; }), body(sorted),
    ]);
  };
};
export const Empty = () => h(Table, { caption: "Projects" }, () => [
  head(),
  h(TableBody, null, () => [h(TableRow, null, () => [
    h(TableCell, { colspan: 2, class: "sb-table__empty" }, () => ["No projects yet."]),
  ])]),
]);
