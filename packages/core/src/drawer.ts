import type { ComponentSpec } from "./spec.js";
import type { OverlaySide } from "./popover.js";

export const drawerSides = ["top", "bottom", "left", "right"] as const;
export type DrawerSide = OverlaySide;

export const drawerSpec: ComponentSpec = {
  name: "drawer",
  states: ["closed", "open", "closing", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button>; aria-haspopup=dialog, aria-expanded true/false, aria-controls the drawer id",
    content: "modal dialog (native <dialog> with showModal on web, Modal on React Native); aria-modal=true while open, aria-labelledby the title (required), aria-describedby the description when present",
    handle: "the drag handle is visual only (aria-hidden); it is not a drag target in this release",
    "close button": "icon-only, requires an accessible label (default \"Close drawer\")",
  },
  keyboard: [
    "Escape closes the drawer and returns focus to the trigger/opener",
    "Tab and Shift+Tab cycle within the drawer while it is open (focus trap)",
    "Focus moves into the drawer on open (first focusable element, or the drawer itself)",
    "Backdrop/overlay click closes; focus returns to the element that opened the drawer on close",
    "The handle does not drag: close with Escape, the close button or the overlay (honest limit, no swipe-to-dismiss yet)",
  ],
  agentRules: [
    'Import from the framework package root: import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a title to DrawerContent; it becomes the accessible name via aria-labelledby.",
    "side bottom (default)/top/left/right anchors the panel; control with open/onOpenChange (React/RN) or v-model:open (Vue), or defaultOpen uncontrolled.",
    "Drawer is modal and bottom-first for mobile-style actions; use Sheet for edge panels with forms, Dialog for centred confirmations.",
    "Do not promise swipe/drag-to-dismiss: the handle is a visual affordance only in this release, and every action must also be a real button inside.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function drawerClassName(extra?: string): string {
  return ["sb-drawer", extra].filter(Boolean).join(" ");
}
export function drawerTriggerClassName(extra?: string): string {
  return ["sb-drawer__trigger", extra].filter(Boolean).join(" ");
}
export function drawerContentClassName(side: DrawerSide = "bottom", extra?: string): string {
  return ["sb-drawer__content", `sb-drawer__content--${side}`, extra].filter(Boolean).join(" ");
}
export function drawerHandleClassName(extra?: string): string {
  return ["sb-drawer__handle", extra].filter(Boolean).join(" ");
}
