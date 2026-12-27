import type { ComponentSpec } from "./spec.js";

export const skeletonVariants = ["text", "circular", "rectangular"] as const;
export type SkeletonVariant = (typeof skeletonVariants)[number];

export const skeletonSpec: ComponentSpec = {
  name: "skeleton",
  states: ["loading (pulse animation, removed under prefers-reduced-motion)"],
  aria: {
    hidden: "skeletons are decorative placeholders: always aria-hidden, never announced",
    busy: "the loading region itself should carry aria-busy and a status label (e.g. Spinner or role=\"status\" text)",
  },
  keyboard: ["Skeleton is not focusable and has no keyboard behaviour"],
  agentRules: [
    'Import from the framework package root: import { Skeleton } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Match the skeleton shape to the content it replaces to avoid layout shift.",
    "Announce loading once on the region (aria-busy + status text); skeletons themselves stay aria-hidden.",
    "Style only through semantic tokens; never hard-code colours.",
  ],
};

export function skeletonClassName(variant: SkeletonVariant = "rectangular", extra?: string): string {
  return ["sb-skeleton", `sb-skeleton--${variant}`, extra].filter(Boolean).join(" ");
}
