import type { ComponentSpec } from "./spec.js";

export const tableSizes = ["sm", "md", "lg"] as const;
export type TableSize = (typeof tableSizes)[number];
export const tableSortDirections = ["ascending", "descending", "none"] as const;
export type TableSortDirection = (typeof tableSortDirections)[number];

/** aria-sort value for a sortable header, or undefined when not sorted. */
export function tableAriaSort(direction?: TableSortDirection): "ascending" | "descending" | undefined {
  return direction === "ascending" || direction === "descending" ? direction : undefined;
}

/** Next sort direction when a header is activated: none -> ascending -> descending -> none. */
export function tableNextSortDirection(current?: TableSortDirection): TableSortDirection {
  if (current === "ascending") return "descending";
  if (current === "descending") return "none";
  return "ascending";
}

export const tableSpec: ComponentSpec = {
  name: "table",
  states: ["default", "hover", "selected", "sorted-ascending", "sorted-descending", "empty"],
  aria: {
    role: "native table semantics on web (table/thead/tbody/th scope=col/td); caption names the table",
    "aria-sort": "ascending/descending on the sorted column header only; sort state also in the header button label",
    "aria-selected": "selected rows are announced and shown with more than colour (weight/check text)",
    caption: "a visible caption (or aria-label) naming what the rows are; empty state is a row saying so in text",
  },
  keyboard: [
    "Tab moves through interactive cells (links, buttons, sort headers) in reading order; the table itself is not a tab stop",
    "Sort headers are real buttons: Enter/Space toggles ascending, descending, then unsorted",
    "Wide tables scroll horizontally inside their region; page scroll is never hijacked",
  ],
  agentRules: [
    'Import from the framework package root: import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Use Table for tabular data with row/column relationships; use a list or Card grid for non-tabular content.",
    "Always give a caption naming the data, scope=\"col\" headers, and text for empty/loading states.",
    "Mark selected rows with selected and a text cue, never colour alone; sortable headers expose aria-sort.",
    "Sizes sm/md/lg set density; striped is a reading aid only and never encodes meaning.",
    "Style only through semantic tokens (--sb-surface, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function tableClassName(size: TableSize = "md", striped?: boolean, extra?: string): string {
  return ["sb-table", `sb-table--${size}`, striped ? "sb-table--striped" : undefined, extra]
    .filter(Boolean).join(" ");
}
export function tableWrapperClassName(extra?: string): string {
  return ["sb-table__wrapper", extra].filter(Boolean).join(" ");
}
export function tableCaptionClassName(extra?: string): string {
  return ["sb-table__caption", extra].filter(Boolean).join(" ");
}
export function tableHeaderClassName(extra?: string): string {
  return ["sb-table__header", extra].filter(Boolean).join(" ");
}
export function tableBodyClassName(extra?: string): string {
  return ["sb-table__body", extra].filter(Boolean).join(" ");
}
export function tableFooterClassName(extra?: string): string {
  return ["sb-table__footer", extra].filter(Boolean).join(" ");
}
export function tableRowClassName(extra?: string): string {
  return ["sb-table__row", extra].filter(Boolean).join(" ");
}
export function tableHeadClassName(extra?: string): string {
  return ["sb-table__head", extra].filter(Boolean).join(" ");
}
export function tableCellClassName(extra?: string): string {
  return ["sb-table__cell", extra].filter(Boolean).join(" ");
}
