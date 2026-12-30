import type { ComponentSpec } from "./spec.js";
import { menubarNextIndex } from "./menubar.js";
import type { MenubarItemState } from "./menubar.js";

export const navigationMenuOrientations = ["horizontal", "vertical"] as const;
export type NavigationMenuOrientation = (typeof navigationMenuOrientations)[number];
export type NavigationMenuTriggerState = MenubarItemState;

/**
 * Next trigger index for arrow navigation between disclosure triggers:
 * ArrowLeft/ArrowRight horizontally, ArrowUp/ArrowDown vertically,
 * Home/End jump, wrapping and skipping disabled triggers.
 */
export function navigationMenuNextIndex(
  items: readonly NavigationMenuTriggerState[], current: number, key: string,
  orientation: NavigationMenuOrientation = "horizontal",
): number {
  const mapped = orientation === "vertical"
    ? { ArrowDown: "ArrowRight", ArrowUp: "ArrowLeft" }[key] ?? key
    : key;
  return menubarNextIndex(items, current, mapped);
}

export const navigationMenuSpec: ComponentSpec = {
  name: "navigation-menu",
  states: ["closed", "open", "hover", "focus-visible", "current", "disabled"],
  aria: {
    role: "navigation landmark (nav) containing a list of links and disclosure triggers",
    "aria-label": "the nav is labelled (label prop, default \"Main\"); use a distinct label per nav landmark",
    "aria-expanded": "true on a disclosure trigger while its panel is open, with aria-controls",
    "aria-current": "\"page\" on the link for the current page; links remain real links with href",
  },
  keyboard: [
    "Tab moves through triggers and links in order; links activate natively with Enter",
    "Enter/Space on a disclosure trigger toggles its panel; ArrowDown opens it and focuses the first link",
    "ArrowLeft/ArrowRight (ArrowUp/ArrowDown when vertical) move between triggers, Home/End jump",
    "Escape closes the open panel and returns focus to its trigger",
  ],
  agentRules: [
    'Import from the framework package root: import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Links stay links: NavigationMenuLink renders a real anchor with href (web) / link-role Pressable with onPress (React Native); never turn navigation into menuitems — that is Menubar/DropdownMenu territory.",
    "Label the nav landmark, give each disclosure item a stable value, and mark the current page link active (aria-current=\"page\").",
    "One panel open at a time; Escape closes it and returns focus to the trigger. Panels hold links, not forms or actions.",
    "Control the open panel with value/onValueChange (React, React Native) or v-model (Vue), or leave uncontrolled.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the trigger corner, --sb-motion-fast); never delay, move or drop focus for it, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "Style only through semantic tokens; never hard-code colours or remove the focus ring.",
  ],
};

export function navigationMenuClassName(
  orientation: NavigationMenuOrientation = "horizontal", extra?: string,
): string {
  return ["sb-navigation-menu", `sb-navigation-menu--${orientation}`, extra]
    .filter(Boolean).join(" ");
}
export function navigationMenuListClassName(extra?: string): string {
  return ["sb-navigation-menu__list", extra].filter(Boolean).join(" ");
}
export function navigationMenuItemClassName(extra?: string): string {
  return ["sb-navigation-menu__item", extra].filter(Boolean).join(" ");
}
export function navigationMenuTriggerClassName(extra?: string): string {
  return ["sb-navigation-menu__trigger", extra].filter(Boolean).join(" ");
}
export function navigationMenuContentClassName(extra?: string): string {
  return ["sb-navigation-menu__content", extra].filter(Boolean).join(" ");
}
export function navigationMenuLinkClassName(active = false, extra?: string): string {
  return ["sb-navigation-menu__link",
    active ? "sb-navigation-menu__link--active" : undefined, extra]
    .filter(Boolean).join(" ");
}
