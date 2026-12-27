import type { ComponentSpec } from "./spec.js";
import type { OverlayAlign, OverlaySide } from "./popover.js";

export const hoverCardOpenDelay = 700;
export const hoverCardCloseDelay = 300;

export const hoverCardSpec: ComponentSpec = {
  name: "hover-card",
  states: ["closed", "open", "hover", "focus-visible"],
  aria: {
    trigger: "link (href) or native <button>; aria-expanded true/false, aria-controls the content id",
    content: "role=dialog (non-modal preview), aria-labelledby the trigger unless aria-label is passed; hidden while closed",
  },
  keyboard: [
    "Hover or keyboard focus on the trigger opens after openDelay (default 700ms); moving into the card keeps it open",
    "Leaving trigger and card, or blurring out of both, closes after closeDelay (default 300ms)",
    "Tab can move from the trigger into links inside the card; focus is never trapped",
    "Escape closes the card and returns focus to the trigger",
  ],
  agentRules: [
    'Import from the framework package root: import { HoverCard, HoverCardTrigger, HoverCardContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "HoverCard previews a linked thing (person, repo, product). The trigger stays a real link/button that works without the card.",
    "Never hide essential actions or information only in a hover card — touch and keyboard users must reach the same destination via the trigger.",
    "Control with open/onOpenChange (React/RN) or v-model:open (Vue), or let hover/focus drive it; side top/bottom/left/right, align start/center/end.",
    "On React Native there is no hover: pressing the trigger toggles the preview card.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function hoverCardClassName(extra?: string): string {
  return ["sb-hover-card", extra].filter(Boolean).join(" ");
}
export function hoverCardTriggerClassName(extra?: string): string {
  return ["sb-hover-card__trigger", extra].filter(Boolean).join(" ");
}
export function hoverCardContentClassName(side: OverlaySide = "bottom", align: OverlayAlign = "center", extra?: string): string {
  return ["sb-hover-card__content", `sb-overlay--${side}`, `sb-overlay--align-${align}`, extra].filter(Boolean).join(" ");
}
