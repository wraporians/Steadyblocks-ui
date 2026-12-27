import type { ComponentSpec } from "./spec.js";

export const defaultAspectRatio = 16 / 9;

export const aspectRatioSpec: ComponentSpec = {
  name: "aspect-ratio",
  states: ["default", "loading"],
  aria: {
    container: "plain container with no role; the child (image, video, embed) carries its own accessible name",
    media: "images still need alt text (or alt=\"\" when decorative); the ratio box never replaces it",
  },
  keyboard: ["AspectRatio is not focusable and has no keyboard behaviour; interactive children keep their own"],
  agentRules: [
    'Import from the framework package root: import { AspectRatio } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Pass ratio as width/height (16/9, 4/3, 1); invalid or non-positive ratios fall back to 16/9.",
    "Use it to reserve space before media loads so the page does not shift; the child fills the box (object-fit: cover on web).",
    "Give the child its own accessible name: alt text on images, a title/label on embeds and videos.",
    "Style only through semantic tokens (--sb-surface, --sb-border); never hard-code colours.",
  ],
};

export function aspectRatioClassName(extra?: string): string {
  return ["sb-aspect-ratio", extra].filter(Boolean).join(" ");
}

/** Sanitised ratio: finite and positive, else the 16/9 default. */
export function aspectRatioValue(ratio?: number): number {
  return typeof ratio === "number" && Number.isFinite(ratio) && ratio > 0 ? ratio : defaultAspectRatio;
}

/** CSS aspect-ratio value, e.g. "1.7777777777777777 / 1". */
export function aspectRatioStyleValue(ratio?: number): string {
  return `${aspectRatioValue(ratio)} / 1`;
}

/** Padding-top percentage for the pre-aspect-ratio fallback technique. */
export function aspectRatioPaddingPercent(ratio?: number): number {
  return 100 / aspectRatioValue(ratio);
}
