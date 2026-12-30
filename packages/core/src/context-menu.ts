import type { ComponentSpec } from "./spec.js";
import { dropdownMenuNextIndex, dropdownMenuTypeaheadIndex } from "./dropdown-menu.js";
import type { DropdownMenuItemState } from "./dropdown-menu.js";

export const contextMenuItemVariants = ["default", "destructive"] as const;
export type ContextMenuItemVariant = (typeof contextMenuItemVariants)[number];
export type ContextMenuItemState = DropdownMenuItemState;

/** Same keyboard model as DropdownMenu: arrows wrap, Home/End jump, disabled skipped. */
export const contextMenuNextIndex = dropdownMenuNextIndex;
/** Type-ahead: first enabled item after `current` whose label starts with `query`. */
export const contextMenuTypeaheadIndex = dropdownMenuTypeaheadIndex;

export const contextMenuSpec: ComponentSpec = {
  name: "context-menu",
  states: ["closed", "open", "hover", "focus-visible", "disabled", "destructive"],
  aria: {
    role: "menu with menuitem children, opened from a labelled trigger region",
    "aria-label": "the menu is named by the trigger label (what the actions apply to)",
    "aria-haspopup": "\"menu\" on the trigger region, with aria-expanded while open",
    disabled: "disabled items are aria-disabled, skipped by arrows and type-ahead, and never activate",
    destructive: "variant=\"destructive\" items say the destructive action in their label text, never colour alone",
  },
  keyboard: [
    "Right-click, long-press, Shift+F10 or the ContextMenu key on the trigger opens the menu and focuses the first item",
    "ArrowUp/ArrowDown move between enabled items (wrapping), Home/End jump, type-ahead matches label starts",
    "Enter/Space activates the focused item, closes the menu and returns focus to the trigger region",
    "Escape or Tab closes without activating; Escape returns focus to the trigger region",
  ],
  agentRules: [
    'Import from the framework package root: import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always label the trigger region with what the actions apply to (label=\"Project actions\"); the menu takes that name.",
    "Context menu actions must also be reachable without right-click/long-press (a visible button or menu elsewhere); never hide the only path to an action here.",
    "Every item needs a text label naming the action; destructive items use variant=\"destructive\" plus explicit wording.",
    "Control with open/onOpenChange (React, React Native) or v-model:open (Vue), or defaultOpen uncontrolled; item activation fires onSelect.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the pointer/trigger corner, --sb-motion-fast); focus lands on the first item immediately — never delay or move focus for animation, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "React Native opens on long-press into a Modal menu panel. Style only through semantic tokens; never hard-code colours or remove outlines.",
  ],
};

export function contextMenuClassName(extra?: string): string {
  return ["sb-context-menu", extra].filter(Boolean).join(" ");
}
export function contextMenuTriggerClassName(extra?: string): string {
  return ["sb-context-menu__trigger", extra].filter(Boolean).join(" ");
}
export function contextMenuContentClassName(extra?: string): string {
  return ["sb-context-menu__content", extra].filter(Boolean).join(" ");
}
export function contextMenuItemClassName(
  variant: ContextMenuItemVariant = "default", extra?: string,
): string {
  return ["sb-context-menu__item",
    variant === "destructive" ? "sb-context-menu__item--destructive" : undefined, extra]
    .filter(Boolean).join(" ");
}
export function contextMenuLabelClassName(extra?: string): string {
  return ["sb-context-menu__label", extra].filter(Boolean).join(" ");
}
export function contextMenuSeparatorClassName(extra?: string): string {
  return ["sb-context-menu__separator", extra].filter(Boolean).join(" ");
}
export function contextMenuShortcutClassName(extra?: string): string {
  return ["sb-context-menu__shortcut", extra].filter(Boolean).join(" ");
}
