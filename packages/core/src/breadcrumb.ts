import type { ComponentSpec } from "./spec.js";

export interface BreadcrumbItemLike {
  label: string;
  href?: string;
  current?: boolean;
}

export const breadcrumbSpec: ComponentSpec = {
  name: "breadcrumb",
  states: ["default", "current", "hover", "focus-visible"],
  aria: {
    nav: "nav landmark labelled \"Breadcrumb\" by default (label prop renames it when a page has several)",
    list: "ordered list (ol/li) so position and count are announced",
    current: "last/current item is plain text with aria-current=\"page\", never a link to itself",
    separator: "separators are aria-hidden decoration; the collapsed ellipsis glyph is hidden with \"More pages\" screen-reader text",
  },
  keyboard: [
    "Tab reaches each breadcrumb link in order; Enter follows it (native link behaviour)",
    "The current page is not focusable; never trap focus in the breadcrumb",
  ],
  agentRules: [
    'Import from the framework package root: import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Either pass items=[{ label, href }, …, { label, current: true }] or compose the parts; the last item is the current page.",
    "Keep the nav label (\"Breadcrumb\" default) so the landmark is findable; rename it only when a page has more than one breadcrumb.",
    "Long trails collapse with maxItems (first item, ellipsis, tail) — the current page is always visible; never hide it.",
    "Breadcrumb links are real links with hrefs (onPress + accessibilityRole link on React Native); the current page is text with aria-current=\"page\".",
    "Style only through semantic tokens (--sb-muted, --sb-text, --sb-focus); current page is weight + colour, never colour alone.",
  ],
};

export function breadcrumbClassName(extra?: string): string {
  return ["sb-breadcrumb", extra].filter(Boolean).join(" ");
}
export function breadcrumbListClassName(extra?: string): string {
  return ["sb-breadcrumb__list", extra].filter(Boolean).join(" ");
}
export function breadcrumbItemClassName(extra?: string): string {
  return ["sb-breadcrumb__item", extra].filter(Boolean).join(" ");
}
export function breadcrumbLinkClassName(extra?: string): string {
  return ["sb-breadcrumb__link", extra].filter(Boolean).join(" ");
}
export function breadcrumbPageClassName(extra?: string): string {
  return ["sb-breadcrumb__page", extra].filter(Boolean).join(" ");
}
export function breadcrumbSeparatorClassName(extra?: string): string {
  return ["sb-breadcrumb__separator", extra].filter(Boolean).join(" ");
}
export function breadcrumbEllipsisClassName(extra?: string): string {
  return ["sb-breadcrumb__ellipsis", extra].filter(Boolean).join(" ");
}

export interface BreadcrumbEllipsisMarker {
  ellipsis: true;
  hiddenCount: number;
}
export function isBreadcrumbEllipsis<T>(entry: T | BreadcrumbEllipsisMarker): entry is BreadcrumbEllipsisMarker {
  return typeof entry === "object" && entry !== null && (entry as BreadcrumbEllipsisMarker).ellipsis === true;
}

/**
 * Collapse a long trail to at most maxItems entries: first item, an ellipsis
 * marker, then the tail — so the current (last) page always stays visible.
 * maxItems below 3 (or not finite) disables collapsing.
 */
export function collapseBreadcrumbItems<T>(
  items: readonly T[],
  maxItems?: number,
): Array<T | BreadcrumbEllipsisMarker> {
  if (!maxItems || !Number.isFinite(maxItems) || maxItems < 3 || items.length <= maxItems) {
    return [...items];
  }
  const tailCount = maxItems - 2;
  return [
    items[0],
    { ellipsis: true, hiddenCount: items.length - tailCount - 1 },
    ...items.slice(items.length - tailCount),
  ];
}
