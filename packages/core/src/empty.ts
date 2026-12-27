import type { ComponentSpec } from "./spec.js";

export const emptyVariants = ["default", "outline"] as const;
export type EmptyVariant = (typeof emptyVariants)[number];

export const emptyHeadingLevels = [2, 3, 4] as const;
export type EmptyHeadingLevel = (typeof emptyHeadingLevels)[number];

/** Heading tag for a level; anything unexpected falls back to h2. */
export function emptyHeadingTag(level: number = 2): "h2" | "h3" | "h4" {
  return level === 3 ? "h3" : level === 4 ? "h4" : "h2";
}

export const emptySpec: ComponentSpec = {
  name: "empty",
  states: ["default", "outline", "with-icon", "with-action"],
  aria: {
    role: "status (polite live region) labelled by the title and described by the description, so an empty result announces when it replaces loading/content",
    heading: "title renders as a real heading (headingLevel 2/3/4, default 2) that fits the page outline — never styled plain text",
    description: "visible description saying why it is empty and what to do next; never icon or illustration alone",
    action: "the recovery action is a real button or link (actionLabel + onAction/href, or children) with a label naming the outcome, e.g. \"Create project\"",
    icon: "decorative icon/illustration is aria-hidden; the title and description carry the meaning",
  },
  keyboard: [
    "Empty itself is not focusable; Tab reaches the action button/link in natural order and Enter/Space activates it",
    "Do not move focus to Empty when it appears — the polite status announcement is enough; focus stays where the user was",
  ],
  agentRules: [
    'Import from the framework package root: import { Empty } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "title is required and renders as a heading: set headingLevel to fit the outline (default 2); add description explaining why it is empty and the next step.",
    "Give one clear recovery action: actionLabel with onAction (button) or href (link), or action children/slot (EmptyAction) — never a clickable container.",
    "Variant default (plain) or outline (dashed border panel); icon is decorative and hidden from assistive tech.",
    "Show Empty only once loading has finished with zero results; while loading show Skeleton/Spinner with aria-busy instead, and use Alert for errors.",
    "React Native: polite live-region View, title is an accessibility header, action is a >=44dp Pressable (button or link role).",
    "Style only through semantic tokens (--sb-surface, --sb-border, --sb-muted, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function emptyClassName(variant: EmptyVariant = "default", extra?: string): string {
  return ["sb-empty", `sb-empty--${variant}`, extra].filter(Boolean).join(" ");
}
export function emptyActionClassName(extra?: string): string {
  return ["sb-empty__action", extra].filter(Boolean).join(" ");
}
