import type { ComponentSpec } from "./spec.js";
import { dropdownMenuNextIndex, dropdownMenuTypeaheadIndex } from "./dropdown-menu.js";
import type { DropdownMenuItemState } from "./dropdown-menu.js";

export const menubarSizes = ["sm", "md", "lg"] as const;
export type MenubarSize = (typeof menubarSizes)[number];
export const menubarItemVariants = ["default", "destructive"] as const;
export type MenubarItemVariant = (typeof menubarItemVariants)[number];
export type MenubarItemState = DropdownMenuItemState;

/**
 * Next menubar trigger index for ArrowLeft/ArrowRight/Home/End, wrapping and
 * skipping disabled triggers. Returns -1 when nothing is enabled.
 */
export function menubarNextIndex(
  items: readonly MenubarItemState[], current: number, key: string,
): number {
  const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((i) => i >= 0);
  if (!enabled.length) return -1;
  if (key === "Home") return enabled[0];
  if (key === "End") return enabled[enabled.length - 1];
  if (key !== "ArrowRight" && key !== "ArrowLeft") return current;
  const pos = enabled.indexOf(current);
  if (pos === -1) return key === "ArrowRight" ? enabled[0] : enabled[enabled.length - 1];
  const next = key === "ArrowRight" ? pos + 1 : pos - 1;
  return enabled[(next + enabled.length) % enabled.length];
}

/** Inside an open menubar menu, items use the shared menu keyboard model. */
export const menubarMenuNextIndex = dropdownMenuNextIndex;
export const menubarTypeaheadIndex = dropdownMenuTypeaheadIndex;

export const menubarSpec: ComponentSpec = {
  name: "menubar",
  states: ["closed", "open", "hover", "focus-visible", "disabled", "destructive"],
  aria: {
    role: "menubar with menuitem triggers; each trigger opens a menu of menuitem actions",
    "aria-label": "the menubar is labelled (label prop, default \"Menu bar\")",
    "aria-haspopup": "\"menu\" on each trigger, with aria-expanded and aria-controls for its menu",
    "roving tabindex": "one trigger is tabbable; ArrowLeft/ArrowRight move between menus",
    destructive: "variant=\"destructive\" items say the destructive action in their label text, never colour alone",
  },
  keyboard: [
    "Tab reaches the menubar once (roving tabindex); ArrowLeft/ArrowRight/Home/End move between menu triggers",
    "Enter, Space or ArrowDown on a trigger opens its menu and focuses the first item; ArrowUp focuses the last",
    "Inside a menu: ArrowUp/ArrowDown wrap and skip disabled, Home/End jump, type-ahead matches label starts",
    "ArrowLeft/ArrowRight inside an open menu switch to the neighbouring menu; Escape closes and returns focus to the trigger; Tab closes and moves on",
  ],
  agentRules: [
    'Import from the framework package root: import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Use a menubar for app-style command sets (File/Edit/View); use NavigationMenu for site navigation links and DropdownMenu for one action list.",
    "Label the menubar and give every MenubarMenu a stable value and a text trigger label naming its command group.",
    "Items are actions with text labels; destructive items use variant=\"destructive\" plus explicit wording. Activation fires onSelect.",
    "One menu open at a time; hovering another trigger while a menu is open switches menus (web). React Native opens each menu in a Modal panel.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the trigger corner, --sb-motion-fast); focus lands on an item immediately, including when switching menus — never delay or move focus for animation, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "Style only through semantic tokens; never hard-code colours or remove the focus ring.",
  ],
};

export function menubarClassName(size: MenubarSize = "md", extra?: string): string {
  return ["sb-menubar", `sb-menubar--${size}`, extra].filter(Boolean).join(" ");
}
export function menubarMenuClassName(extra?: string): string {
  return ["sb-menubar__menu", extra].filter(Boolean).join(" ");
}
export function menubarTriggerClassName(extra?: string): string {
  return ["sb-menubar__trigger", extra].filter(Boolean).join(" ");
}
export function menubarContentClassName(extra?: string): string {
  return ["sb-menubar__content", extra].filter(Boolean).join(" ");
}
export function menubarItemClassName(
  variant: MenubarItemVariant = "default", extra?: string,
): string {
  return ["sb-menubar__item",
    variant === "destructive" ? "sb-menubar__item--destructive" : undefined, extra]
    .filter(Boolean).join(" ");
}
export function menubarLabelClassName(extra?: string): string {
  return ["sb-menubar__label", extra].filter(Boolean).join(" ");
}
export function menubarSeparatorClassName(extra?: string): string {
  return ["sb-menubar__separator", extra].filter(Boolean).join(" ");
}
export function menubarShortcutClassName(extra?: string): string {
  return ["sb-menubar__shortcut", extra].filter(Boolean).join(" ");
}
