import type { ComponentSpec } from "./spec.js";
import type { OverlaySide } from "./popover.js";

export const sheetSides = ["top", "bottom", "left", "right"] as const;
export type SheetSide = OverlaySide;

export const sheetSpec: ComponentSpec = {
  name: "sheet",
  states: ["closed", "open", "closing", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button>; aria-haspopup=dialog, aria-expanded true/false, aria-controls the sheet id",
    content: "modal dialog (native <dialog> with showModal on web, Modal on React Native); aria-modal=true while open, aria-labelledby the title (required), aria-describedby the description when present",
    "close button": "icon-only, requires an accessible label (default \"Close sheet\")",
  },
  keyboard: [
    "Escape closes the sheet and returns focus to the trigger/opener",
    "Tab and Shift+Tab cycle within the sheet while it is open (focus trap)",
    "Focus moves into the sheet on open (first focusable element, or the sheet itself)",
    "Backdrop/overlay click closes; focus returns to the element that opened the sheet on close",
  ],
  agentRules: [
    'Import from the framework package root: import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a title to SheetContent; it becomes the accessible name via aria-labelledby.",
    "side top/bottom/left/right (default right) anchors the panel to that edge; control with open/onOpenChange (React/RN) or v-model:open (Vue), or defaultOpen uncontrolled.",
    "Sheet is modal: use it for a focused sub-task (filters, details, edit form) that slides from an edge; use Dialog for centred confirmations, Drawer for bottom-first mobile actions.",
    "Never render a second modal over a sheet; destructive actions name the action, not just \"OK\".",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function sheetClassName(extra?: string): string {
  return ["sb-sheet", extra].filter(Boolean).join(" ");
}
export function sheetTriggerClassName(extra?: string): string {
  return ["sb-sheet__trigger", extra].filter(Boolean).join(" ");
}
export function sheetContentClassName(side: SheetSide = "right", extra?: string): string {
  return ["sb-sheet__content", `sb-sheet__content--${side}`, extra].filter(Boolean).join(" ");
}
