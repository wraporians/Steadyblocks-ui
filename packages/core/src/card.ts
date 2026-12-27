import type { ComponentSpec } from "./spec.js";

export const cardVariants = ["elevated", "outlined", "flat"] as const;
export type CardVariant = (typeof cardVariants)[number];

export const cardSpec: ComponentSpec = {
  name: "card",
  states: ["default", "hover (only when it contains a primary link)"],
  aria: {
    role: "none by default; use as=\"article\" or as=\"section\" when the card is a self-contained item",
    heading: "CardTitle renders a heading; choose the level that fits the page outline",
    link: "whole-card navigation uses one real link inside the card (stretched-link pattern), never a clickable card",
  },
  keyboard: [
    "Card itself is not focusable and has no keyboard behaviour",
    "Links and buttons inside the card keep their native Tab order",
  ],
  agentRules: [
    'Import from the framework package root: import { Card, CardHeader, CardTitle, CardContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Never make the whole card a click target or add onClick to the card; put one real link/button inside.",
    "CardTitle must use the heading level that fits the surrounding page outline.",
    "Do not nest interactive elements inside a stretched link.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-muted, --sb-border); never hard-code colours.",
  ],
};

export function cardClassName(variant: CardVariant = "elevated", extra?: string): string {
  return ["sb-card", `sb-card--${variant}`, extra].filter(Boolean).join(" ");
}

export const cardPartClassNames = {
  header: "sb-card__header",
  title: "sb-card__title",
  description: "sb-card__description",
  content: "sb-card__content",
  footer: "sb-card__footer",
} as const;
