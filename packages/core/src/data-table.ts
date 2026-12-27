import type { ComponentSpec } from "./spec.js";

export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "start" | "end";
}
export interface DataTableRow {
  id: string;
  cells: Record<string, string | number>;
  /** Extra text the filter matches (never rendered). */
  keywords?: string;
}
export type DataTableSortDirection = "ascending" | "descending";
export interface DataTableSort { key: string; direction: DataTableSortDirection }

/** Next sort state when a header is activated: asc -> desc -> asc (new column starts asc). */
export function dataTableNextSort(
  current: DataTableSort | undefined, key: string,
): DataTableSort {
  if (current?.key === key && current.direction === "ascending") {
    return { key, direction: "descending" };
  }
  return { key, direction: "ascending" };
}
export function sortDataTableRows(
  rows: readonly DataTableRow[], sort?: DataTableSort,
): DataTableRow[] {
  if (!sort) return [...rows];
  const sign = sort.direction === "descending" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const av = a.cells[sort.key];
    const bv = b.cells[sort.key];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * sign;
    return String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true }) * sign;
  });
}
export function filterDataTableRows(
  rows: readonly DataTableRow[], query: string,
): DataTableRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...rows];
  return rows.filter((row) =>
    [...Object.values(row.cells).map(String), row.keywords ?? ""]
      .join(" ").toLowerCase().includes(q));
}
export function dataTablePageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}
export function dataTablePageRows(
  rows: readonly DataTableRow[], page: number, pageSize: number,
): DataTableRow[] {
  const size = Math.max(1, pageSize);
  const clamped = Math.min(Math.max(1, page), dataTablePageCount(rows.length, size));
  return rows.slice((clamped - 1) * size, clamped * size);
}
export function toggleDataTableSelection(
  selectedIds: readonly string[], id: string,
): string[] {
  return selectedIds.includes(id)
    ? selectedIds.filter((s) => s !== id) : [...selectedIds, id];
}
export function dataTableStatusText(
  shown: number, total: number, selected: number,
): string {
  const rows = total === 1 ? "1 row" : `${shown} of ${total} rows`;
  return selected ? `${rows}, ${selected} selected` : rows;
}

export const dataTableSpec: ComponentSpec = {
  name: "data-table",
  states: ["default", "sorted-ascending", "sorted-descending", "filtered", "empty", "selected", "paginated"],
  aria: {
    role: "native table with caption (the label), scope=col headers; sortable headers are buttons inside th with aria-sort on the sorted th only",
    selection: "row selection is a real checkbox per row labelled Select row <first cell>; the header checkbox selects the visible page and is indeterminate when partial; selected rows also carry a Selected text cue",
    filter: "optional filter is a labelled search input; result counts announce politely",
    pagination: "previous/next are labelled buttons disabling at the ends with Page n of m text; page changes keep focus on the control used",
    empty: "no matching rows renders an explicit empty row/message, never a blank table",
  },
  keyboard: [
    "Tab reaches filter, sortable header buttons, row checkboxes and pagination in reading order",
    "Enter/Space on a sortable header toggles ascending/descending; Space toggles row selection",
  ],
  agentRules: [
    'Import from the framework package root: import { DataTable } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "label (caption) is required; columns=[{ key, label, sortable, align }], rows=[{ id, cells: { key: string|number }, keywords }]; cell values are text/numbers — rich cell content belongs in Table.",
    "Sort/filter/pagination/selection are built in but simple: sort/onSortChange, selectedIds/onSelectionChange (Vue v-model:selected-ids), pageSize enables pagination, searchable enables the filter; defaultSort/defaultSelectedIds uncontrolled.",
    "Sorting is client-side over the rows given; for server data, sort before passing rows and keep aria-sort truthful via the sort prop.",
    "React Native: header/row Views in a horizontal ScrollView, sort and pagination Pressables >=44dp, checkbox-role selection Pressables with checked state.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function dataTableClassName(extra?: string): string {
  return ["sb-data-table", extra].filter(Boolean).join(" ");
}
