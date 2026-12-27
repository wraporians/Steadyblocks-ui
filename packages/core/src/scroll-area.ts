import type { ComponentSpec } from "./spec.js";

export const scrollAreaOrientations = ["vertical", "horizontal", "both"] as const;
export type ScrollAreaOrientation = (typeof scrollAreaOrientations)[number];

/** CSS overflow values for an orientation (the other axis stays visible/auto-safe). */
export function scrollAreaOverflow(orientation: ScrollAreaOrientation = "vertical"): {
  overflowX: "auto" | "hidden"; overflowY: "auto" | "hidden";
} {
  return {
    overflowX: orientation === "horizontal" || orientation === "both" ? "auto" : "hidden",
    overflowY: orientation === "vertical" || orientation === "both" ? "auto" : "hidden",
  };
}

export const scrollAreaSpec: ComponentSpec = {
  name: "scroll-area",
  states: ["default", "hover", "focus-visible", "scrolling"],
  aria: {
    role: "region with an aria-label naming the scrollable content, focusable so keyboard users can scroll it",
    label: "visible heading or aria-label (e.g. \"Release notes\"); never an unlabelled scroll trap",
    scrollbar: "native scrolling with a styled scrollbar; content is never hidden from assistive tech or find-in-page",
  },
  keyboard: [
    "Tab reaches the region (tabIndex 0); arrow keys, PageUp/PageDown, Home/End scroll it natively",
    "Shift+Tab leaves; focus inside scrollable content scrolls it into view natively",
    "Never hijack wheel/touch scrolling or trap focus inside the area",
  ],
  agentRules: [
    'Import from the framework package root: import { ScrollArea } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always label the region and set a real max height/width; unbounded content belongs in normal page flow.",
    "Orientation vertical (default), horizontal or both; keep interactive children reachable by Tab in order.",
    "Do not put essential content only inside a scroll area when it could be on the page; never nest scroll areas.",
    "React Native maps to ScrollView (horizontal prop for horizontal orientation) with the same label.",
    "Style only through semantic tokens (--sb-surface, --sb-border, --sb-muted, --sb-focus); never hard-code colours.",
  ],
};

export function scrollAreaClassName(orientation: ScrollAreaOrientation = "vertical", extra?: string): string {
  return ["sb-scroll-area", `sb-scroll-area--${orientation}`, extra].filter(Boolean).join(" ");
}
export function scrollAreaViewportClassName(extra?: string): string {
  return ["sb-scroll-area__viewport", extra].filter(Boolean).join(" ");
}
