import type { ComponentSpec } from "./spec.js";

export const dropdownMenuAligns = ["start", "center", "end"] as const;
export type DropdownMenuAlign = (typeof dropdownMenuAligns)[number];
export const dropdownMenuItemVariants = ["default", "destructive"] as const;
export type DropdownMenuItemVariant = (typeof dropdownMenuItemVariants)[number];

export interface DropdownMenuItemState { disabled?: boolean; label?: string }

/** Next enabled menu index for ArrowUp/ArrowDown/Home/End, wrapping around. */
export function dropdownMenuNextIndex(
  items: readonly DropdownMenuItemState[], current: number, key: string,
): number {
  const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((i) => i >= 0);
  if (!enabled.length) return -1;
  if (key === "Home") return enabled[0];
  if (key === "End") return enabled[enabled.length - 1];
  if (key !== "ArrowDown" && key !== "ArrowUp") return current;
  const pos = enabled.indexOf(current);
  if (pos === -1) return key === "ArrowDown" ? enabled[0] : enabled[enabled.length - 1];
  const next = key === "ArrowDown" ? pos + 1 : pos - 1;
  return enabled[(next + enabled.length) % enabled.length];
}

/** Type-ahead: first enabled item after `current` whose label starts with `query`. */
export function dropdownMenuTypeaheadIndex(
  items: readonly DropdownMenuItemState[], current: number, query: string,
): number {
  const needle = query.trim().toLowerCase();
  if (!needle) return current;
  for (let step = 1; step <= items.length; step += 1) {
    const index = (current + step) % items.length;
    const item = items[index];
    if (!item.disabled && item.label?.trim().toLowerCase().startsWith(needle)) return index;
  }
  return current;
}

export const dropdownMenuSpec: ComponentSpec = {
  name: "dropdown-menu",
  states: ["closed", "open", "hover", "focus-visible", "disabled", "destructive"],
  aria: {
    role: "menu with menuitem children; trigger is a button with aria-haspopup=\"menu\"",
    "aria-expanded": "true while the menu is open, on the trigger",
    "aria-controls": "trigger points at the menu id",
    disabled: "disabled items are aria-disabled, skipped by arrows and type-ahead, and never activate",
    destructive: "variant=\"destructive\" items say the destructive action in their label text, never colour alone",
  },
  keyboard: [
    "Enter, Space, ArrowDown or ArrowUp on the trigger opens the menu and focuses an item",
    "ArrowUp/ArrowDown move between enabled items (wrapping), Home/End jump, type-ahead matches label starts",
    "Enter/Space activates the focused item, closes the menu and returns focus to the trigger",
    "Escape or Tab closes without activating; Escape returns focus to the trigger",
  ],
  agentRules: [
    'Import from the framework package root: import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Menu items are actions, not navigation state: use Select for choosing a value and links for navigation.",
    "Every item needs a text label naming the action; destructive items use variant=\"destructive\" plus explicit wording.",
    "Control with open/onOpenChange (React, React Native) or v-model:open (Vue), or defaultOpen uncontrolled; item activation fires onSelect.",
    "Keep the visible focus ring; never remove outlines or trap focus in the menu.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the trigger edge for align start/center/end, --sb-motion-fast); focus lands on an item immediately — never delay or move focus for animation, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function dropdownMenuClassName(extra?: string): string {
  return ["sb-dropdown-menu", extra].filter(Boolean).join(" ");
}
export function dropdownMenuTriggerClassName(extra?: string): string {
  return ["sb-dropdown-menu__trigger", extra].filter(Boolean).join(" ");
}
export function dropdownMenuContentClassName(align: DropdownMenuAlign = "start", extra?: string): string {
  return ["sb-dropdown-menu__content", `sb-dropdown-menu__content--${align}`, extra].filter(Boolean).join(" ");
}
export function dropdownMenuItemClassName(variant: DropdownMenuItemVariant = "default", extra?: string): string {
  return ["sb-dropdown-menu__item", variant === "destructive" ? "sb-dropdown-menu__item--destructive" : undefined, extra]
    .filter(Boolean).join(" ");
}
export function dropdownMenuLabelClassName(extra?: string): string {
  return ["sb-dropdown-menu__label", extra].filter(Boolean).join(" ");
}
export function dropdownMenuSeparatorClassName(extra?: string): string {
  return ["sb-dropdown-menu__separator", extra].filter(Boolean).join(" ");
}
export function dropdownMenuShortcutClassName(extra?: string): string {
  return ["sb-dropdown-menu__shortcut", extra].filter(Boolean).join(" ");
}
