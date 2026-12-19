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
    'Import from the framework package root: import { Card, CardHeader, CardTitle, CardContent } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Never make the whole card a click target or add onClick to the card; put one real link/button inside.",
    "CardTitle must use the heading level that fits the surrounding page outline.",
    "Do not nest interactive elements inside a stretched link.",
    "Style only through semantic tokens (--wc-surface-raised, --wc-text, --wc-muted, --wc-border); never hard-code colours.",
  ],
};

export function cardClassName(variant: CardVariant = "elevated", extra?: string): string {
  return ["wc-card", `wc-card--${variant}`, extra].filter(Boolean).join(" ");
}

export const cardPartClassNames = {
  header: "wc-card__header",
  title: "wc-card__title",
  description: "wc-card__description",
  content: "wc-card__content",
  footer: "wc-card__footer",
} as const;
