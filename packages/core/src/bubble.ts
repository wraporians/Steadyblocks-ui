import type { ComponentSpec } from "./spec.js";

export const bubbleVariants = ["user", "assistant", "system", "tool"] as const;
export type BubbleVariant = (typeof bubbleVariants)[number];
export const bubbleAlignments = ["start", "end"] as const;
export type BubbleAlignment = (typeof bubbleAlignments)[number];
export const bubblePositions = ["single", "first", "middle", "last"] as const;
export type BubblePosition = (typeof bubblePositions)[number];

/** User bubbles sit at the end (own messages), everyone else at the start. */
export function bubbleAlignForVariant(variant: BubbleVariant = "assistant"): BubbleAlignment {
  return variant === "user" ? "end" : "start";
}

/** Grouped bubbles tighten the corner facing their neighbour in the group. */
export function bubbleIsGrouped(position: BubblePosition = "single"): boolean {
  return position !== "single";
}

export const bubbleSpec: ComponentSpec = {
  name: "bubble",
  states: ["default", "user", "assistant", "system", "tool", "single", "first", "middle", "last"],
  aria: {
    role: "plain container by default — the enclosing Message (article, author, time, status) carries the semantics",
    grouping: "position single/first/middle/last only changes corner radius and spacing for consecutive messages from one author; it never hides the author from assistive tech",
    label: "pass label only when a bubble stands alone without a Message, so it still has an accessible name (role=group)",
    variant: "user/assistant/system/tool is fill + alignment + the Message author text — never colour alone",
  },
  keyboard: [
    "Bubble itself is never focusable or clickable; links/buttons inside keep natural Tab order",
    "Do not put essential actions only on hover over a bubble; render real buttons in the Message footer",
  ],
  agentRules: [
    'Import from the framework package root: import { Bubble } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Bubble is the visual surface inside Message; author/time/status belong to Message, not repeated inside every grouped bubble.",
    "variant user/assistant/system/tool picks fill and default alignment (user=end, others=start); align overrides for RTL or mirrored layouts.",
    "Consecutive messages from one author: position first/middle/last groups them visually; keep one Message per message for screen readers.",
    "Long content wraps (overflow-wrap anywhere); code/tables inside a bubble scroll in their own region, never widen the page.",
    "React Native: Bubble is a View with token colours; alignment is alignSelf, grouping is corner radius — same props.",
    "Style only through semantic tokens (--wc-accent, --wc-on-accent, --wc-surface-raised, --wc-border, --wc-text); never hard-code colours.",
  ],
};

export function bubbleClassName(
  variant: BubbleVariant = "assistant", align?: BubbleAlignment,
  position: BubblePosition = "single", extra?: string,
): string {
  return ["wc-bubble", `wc-bubble--${variant}`,
    `wc-bubble--${align ?? bubbleAlignForVariant(variant)}`,
    `wc-bubble--${position}`, extra].filter(Boolean).join(" ");
}
