import type { ComponentSpec } from "./spec.js";

export const directions = ["ltr", "rtl"] as const;
export type DirectionValue = (typeof directions)[number];

/** Normalise any input to a direction; unknown values use the fallback. */
export function resolveDirection(
  value: string | undefined | null, fallback: DirectionValue = "ltr",
): DirectionValue {
  return value === "rtl" || value === "ltr" ? value : fallback;
}
export function isRtl(dir: DirectionValue): boolean {
  return dir === "rtl";
}
export function oppositeDirection(dir: DirectionValue): DirectionValue {
  return dir === "rtl" ? "ltr" : "rtl";
}
/** Physical side for a logical start/end under a direction. */
export function directionSide(
  dir: DirectionValue, logical: "start" | "end",
): "left" | "right" {
  if (logical === "start") return dir === "rtl" ? "right" : "left";
  return dir === "rtl" ? "left" : "right";
}

export const directionSpec: ComponentSpec = {
  name: "direction",
  states: ["ltr", "rtl"],
  aria: {
    dir: "sets the HTML dir attribute (ltr/rtl) on its subtree so text order, punctuation and logical CSS (margin-inline, inset-inline) follow the reading direction",
    lang: "pair dir with a correct lang attribute on the same subtree (pass lang through) so screen readers use the right voice and pronunciation",
    provider: "DirectionProvider publishes the direction to descendants: useDirection() in React/React Native, useDirection() composable in Vue; nested providers override for their subtree only",
    native: "React Native: the provider sets context + Yoga direction on its wrapper View and reads I18nManager.isRTL as the default; it never calls I18nManager.forceRTL — flipping the whole app needs a reload and is the app's decision",
  },
  keyboard: [
    "Direction adds no Tab stops and changes no key handling; arrow-key models in menus/tabs keep their documented physical keys",
    "Focus order stays DOM order under rtl — author the DOM in reading order and let dir flip the visuals, never reorder with tabindex",
  ],
  agentRules: [
    'Import from the framework package root: import { DirectionProvider, useDirection } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native"); Direction is an alias of the provider.',
    "dir is \"ltr\" or \"rtl\"; set it once at the app root from the locale, and nest a provider only for embedded opposite-direction content (e.g. an Arabic quote in an English page) with lang set too.",
    "Read it with useDirection() ({ dir, isRTL }) for the rare physical-side decision; prefer logical CSS (inline-start/end) so most components flip without code.",
    "Never mirror icons that carry direction meaning by hand-waving: check arrows/chevrons under rtl and flip only directional glyphs, never logos, media or charts.",
    "React Native honesty: DirectionProvider does not call I18nManager.forceRTL/allowRTL and cannot flip a running app; set those in app startup (with reload) and let the provider reflect I18nManager.isRTL.",
    "Style only through semantic tokens and logical properties; never hard-code left/right spacing that breaks under rtl.",
  ],
};

export function directionClassName(dir: DirectionValue = "ltr", extra?: string): string {
  return ["sb-direction", `sb-direction--${dir}`, extra].filter(Boolean).join(" ");
}
