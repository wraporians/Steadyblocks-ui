import type { ComponentSpec } from "./spec.js";

export const paginationSizes = ["sm", "md", "lg"] as const;
export type PaginationSize = (typeof paginationSizes)[number];

/** Sanitised page count: at least 1, whole pages only. */
export function paginationTotalPages(totalPages?: number): number {
  return typeof totalPages === "number" && Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages)) : 1;
}

/** Current page clamped into [1, totalPages]. */
export function clampPaginationPage(page?: number, totalPages?: number): number {
  const total = paginationTotalPages(totalPages);
  const raw = typeof page === "number" && Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.min(total, Math.max(1, raw));
}

export type PaginationRangeItem = number | "ellipsis";

/**
 * Page items to render: first, last, current and `siblingCount` neighbours,
 * with "ellipsis" collapsing the gaps. Always includes the current page.
 */
export function paginationRange(
  page?: number, totalPages?: number, siblingCount = 1,
): PaginationRangeItem[] {
  const total = paginationTotalPages(totalPages);
  const current = clampPaginationPage(page, total);
  const siblings = Math.max(0, Math.floor(siblingCount) || 0);
  const pages = new Set<number>([1, total]);
  for (let p = current - siblings; p <= current + siblings; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const out: PaginationRangeItem[] = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) out.push("ellipsis");
    out.push(p);
  });
  return out;
}

/** Accessible name for a page control, e.g. "Page 3" / "Current page, page 3". */
export function paginationPageLabel(page: number, current?: boolean): string {
  return current ? `Current page, page ${page}` : `Page ${page}`;
}

export const paginationSpec: ComponentSpec = {
  name: "pagination",
  states: ["default", "hover", "focus-visible", "current", "disabled"],
  aria: {
    role: "nav landmark labelled Pagination (or a more specific label) containing a list of page links/buttons",
    "aria-current": "aria-current=\"page\" on the current page only, also shown by weight/background, not colour alone",
    "aria-label": "Previous page / Next page / Page N names; ellipsis is aria-hidden decoration",
    disabled: "previous on page 1 and next on the last page are disabled and inert",
  },
  keyboard: [
    "Tab moves through previous, page and next controls in order; Enter/Space activates",
    "The current page is not a link to itself when rendered as a button; it stays reachable and announced",
    "Focus is never moved or trapped by changing pages; the new page content is announced by the page itself",
  ],
  agentRules: [
    'Import from the framework package root: import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Build the items from paginationRange(page, totalPages) so first/last/current and ellipses stay consistent.",
    "Mark exactly one item current (aria-current=\"page\"); previous/next disable at the ends instead of disappearing.",
    "Use href links when pages have URLs, buttons with onPageChange when they do not; never both on one control.",
    "Label the nav when a page has more than one pagination (e.g. \"Search results pages\").",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function paginationClassName(size: PaginationSize = "md", extra?: string): string {
  return ["sb-pagination", `sb-pagination--${size}`, extra].filter(Boolean).join(" ");
}
export function paginationContentClassName(extra?: string): string {
  return ["sb-pagination__content", extra].filter(Boolean).join(" ");
}
export function paginationItemClassName(extra?: string): string {
  return ["sb-pagination__item", extra].filter(Boolean).join(" ");
}
export function paginationLinkClassName(extra?: string): string {
  return ["sb-pagination__link", extra].filter(Boolean).join(" ");
}
export function paginationEllipsisClassName(extra?: string): string {
  return ["sb-pagination__ellipsis", extra].filter(Boolean).join(" ");
}
