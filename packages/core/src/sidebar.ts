import type { ComponentSpec } from "./spec.js";
import type { IconDefinition, IconName } from "./icon.js";

export interface SidebarItem {
  id: string;
  label: string;
  href?: string;
  current?: boolean;
  disabled?: boolean;
  /** Short count/status shown as text (for example "3"), never colour-only. */
  badge?: string;
  /**
   * Rail/row icon: an IconName (pulls the full set) or an imported
   * definition such as homeIcon (tree-shaken). Falls back to the label
   * initial in the collapsed rail when omitted.
   */
  icon?: IconName | IconDefinition;
}
export interface SidebarGroup {
  id: string;
  label?: string;
  items: SidebarItem[];
}
export function sidebarItems(groups: readonly SidebarGroup[]): SidebarItem[] {
  return groups.flatMap((group) => group.items);
}
export function sidebarCurrentItem(
  groups: readonly SidebarGroup[],
): SidebarItem | undefined {
  return sidebarItems(groups).find((item) => item.current);
}
export function sidebarItemLabel(item: SidebarItem, collapsed?: boolean): string {
  const base = item.badge ? `${item.label}, ${item.badge}` : item.label;
  return collapsed ? base : base;
}
/** Visible rail glyph when collapsed (web parity with React Native initials). */
export function sidebarItemInitial(item: SidebarItem): string {
  return item.label.trim().charAt(0).toUpperCase() || "?";
}
export function sidebarToggleLabel(collapsed: boolean, label: string): string {
  return collapsed ? `Expand ${label}` : `Collapse ${label}`;
}

export const sidebarSpec: ComponentSpec = {
  name: "sidebar",
  states: ["expanded", "collapsed", "current", "disabled"],
  aria: {
    role: "nav landmark with a label; groups are headed lists (heading + ul/li); items with href are real links, items without are real buttons",
    current: "exactly one item may be current: aria-current=page plus a visible current style and the word current is never colour alone",
    collapse: "collapse toggle is a button with aria-expanded naming Expand/Collapse <label>; collapsed items keep their full accessible names and show the item icon in the rail (label initial when no icon; full labels hide visually only, title tooltip on web)",
    badge: "badge counts render as text next to the label and inside the accessible name when collapsed",
  },
  keyboard: [
    "Tab moves through toggle then items in reading order (natural order, no roving tabindex in a nav landmark)",
    "Enter activates links/buttons natively; disabled items are not focusable",
  ],
  agentRules: [
    'Import from the framework package root: import { Sidebar } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "label names the nav landmark (for example \"Primary\"); groups=[{ id, label, items: [{ id, label, href, current, disabled, badge, icon }] }]; icon is an IconName or an imported definition (homeIcon, tree-shaken), expanded shows icon + label, collapsed icon only; title/header and footer content compose around the list.",
    "collapsed/onCollapsedChange (Vue v-model:collapsed) or defaultCollapsed; collapsible=false removes the toggle. onSelect/@select/onPress fires for button items (and alongside link navigation).",
    "Mark the current page from the router (current: true, one item); Sidebar does not guess the route.",
    "React Native: labelled View with link/button Pressables >=44dp, selected state on the current item, collapse toggle Pressable with expanded state; no drawer/gesture behaviour is bundled.",
    "Style only through semantic tokens (--sb-surface, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function sidebarClassName(collapsed?: boolean, extra?: string): string {
  return ["sb-sidebar", collapsed ? "sb-sidebar--collapsed" : undefined, extra]
    .filter(Boolean).join(" ");
}
