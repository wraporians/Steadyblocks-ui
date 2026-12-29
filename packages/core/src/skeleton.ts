import type { ComponentSpec } from "./spec.js";

export const skeletonVariants = ["text", "circular", "rectangular"] as const;
export type SkeletonVariant = (typeof skeletonVariants)[number];

/** Handoff phases shared by every SkeletonRegion adapter. */
export const skeletonRegionPhases = ["loading", "handoff", "ready"] as const;
export type SkeletonRegionPhase = (typeof skeletonRegionPhases)[number];

/**
 * Default minimum time a shown skeleton stays up, so a fast load does not
 * flash placeholder -> content. Override per region with `minDisplayMs`
 * (0 disables). Content is never delayed beyond this floor.
 */
export const SKELETON_MIN_DISPLAY_MS = 300;

/** Crossfade length; mirrors the `--sb-motion-base` token (200ms full). */
export const SKELETON_HANDOFF_MS = 200;

/** Milliseconds the skeleton must still stay up to honour the floor. */
export function skeletonRegionRemainingMs(shownAt: number, now: number, minDisplayMs: number = SKELETON_MIN_DISPLAY_MS): number {
  if (!Number.isFinite(minDisplayMs) || minDisplayMs <= 0) return 0;
  return Math.max(0, minDisplayMs - Math.max(0, now - shownAt));
}

export const skeletonSpec: ComponentSpec = {
  name: "skeleton",
  states: [
    "loading (pulse animation, removed under prefers-reduced-motion)",
    "handoff (SkeletonRegion crossfades fallback out and content in, opacity only)",
    "ready (content, aria-busy removed, status text cleared)",
  ],
  aria: {
    hidden: "skeletons are decorative placeholders: always aria-hidden, never announced",
    busy: "SkeletonRegion carries aria-busy=true while loading (including the min-display floor) and removes it at handoff; hand-rolled regions must do the same",
    status: "SkeletonRegion announces the loading label once via a visually hidden role=status node that stays mounted and clears when ready; never put a second status/spinner label inside the region",
  },
  keyboard: [
    "Skeleton is not focusable and has no keyboard behaviour",
    "SkeletonRegion never moves, delays or drops focus: content is focusable from the first handoff frame, and the fallback must contain nothing focusable",
  ],
  agentRules: [
    'Import from the framework package root: import { Skeleton, SkeletonRegion } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Wrap async content in SkeletonRegion (loading + fallback + children) instead of hand-rolling the swap: it owns aria-busy, the one status announcement, the min-display floor and the crossfade.",
    "Match the fallback shape to the content it replaces (or pass minHeight) so the swap causes no layout shift; fallback and content share one grid cell during handoff.",
    "Announce loading once on the region (aria-busy + status text); skeletons themselves stay aria-hidden. Name the task in label, e.g. label=\"Loading orders\".",
    "Reduced motion (prefers-reduced-motion or data-sb-motion=\"none\") makes the handoff an instant swap; never add your own fade on top.",
    "Children unmount while loading (Suspense-fallback semantics): for background refetch of already-shown content, keep loading=false instead of blanking it.",
    "Style only through semantic tokens; never hard-code colours.",
  ],
};

export function skeletonClassName(variant: SkeletonVariant = "rectangular", extra?: string): string {
  return ["sb-skeleton", `sb-skeleton--${variant}`, extra].filter(Boolean).join(" ");
}

export function skeletonRegionClassName(phase: SkeletonRegionPhase, extra?: string): string {
  return ["sb-skeleton-region", `sb-skeleton-region--${phase}`, extra].filter(Boolean).join(" ");
}
