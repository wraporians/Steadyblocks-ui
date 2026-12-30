import type { ComponentSpec } from "./spec.js";

export const overlaySides = ["top", "bottom", "left", "right"] as const;
export type OverlaySide = (typeof overlaySides)[number];
export const overlayAligns = ["start", "center", "end"] as const;
export type OverlayAlign = (typeof overlayAligns)[number];

/** Sanitised hover/focus delay in ms: finite, clamped to 0..5000, else fallback. */
export function overlayDelay(value: number | undefined, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(5000, Math.max(0, Math.round(value)));
}

/** Escape is the one dismiss key every overlay primitive honours. */
export function isOverlayDismissKey(key: string): boolean {
  return key === "Escape";
}

export const popoverSpec: ComponentSpec = {
  name: "popover",
  states: ["closed", "open", "hover", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button>; aria-haspopup=dialog, aria-expanded true/false, aria-controls the content id",
    content: "role=dialog (non-modal), aria-labelledby the trigger unless aria-label is passed; hidden while closed",
    disabled: "a disabled popover trigger is not focusable or toggleable",
  },
  keyboard: [
    "Enter or Space on the trigger toggles (native button behaviour)",
    "Tab moves from the trigger into the content and on through the page; focus is never trapped",
    "Escape closes the popover and returns focus to the trigger",
    "Pointer down outside the popover closes it",
  ],
  agentRules: [
    'Import from the framework package root: import { Popover, PopoverTrigger, PopoverContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "The trigger label must name what opens (e.g. \"Filters\"), never \"Click here\" or a bare icon without aria-label.",
    "Control with open/onOpenChange (React/RN) or v-model:open (Vue), or defaultOpen uncontrolled; side top/bottom/left/right, align start/center/end.",
    "Popover is non-modal: use it for small interactive panels anchored to a trigger; use Dialog/Sheet when the task must interrupt, Tooltip for a short non-interactive hint.",
    "Do not put content the user must see to complete a task only inside a closed popover.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the trigger-facing edge/corner for the chosen side/align, --sb-motion-base); never delay, move or drop focus for it, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function popoverClassName(extra?: string): string {
  return ["sb-popover", extra].filter(Boolean).join(" ");
}
export function popoverTriggerClassName(extra?: string): string {
  return ["sb-popover__trigger", extra].filter(Boolean).join(" ");
}
export function popoverContentClassName(side: OverlaySide = "bottom", align: OverlayAlign = "center", extra?: string): string {
  return ["sb-popover__content", `sb-overlay--${side}`, `sb-overlay--align-${align}`, extra].filter(Boolean).join(" ");
}
