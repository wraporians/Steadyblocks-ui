import type { ComponentSpec } from "./spec.js";

export const markerVariants = ["default", "info", "success", "warning", "danger"] as const;
export type MarkerVariant = (typeof markerVariants)[number];
export const markerSizes = ["sm", "md"] as const;
export type MarkerSize = (typeof markerSizes)[number];

/** Decorative glyph per variant; the visible label text carries the meaning. */
export function markerIcon(variant: MarkerVariant = "default"): string {
  switch (variant) {
    case "success": return "✓";
    case "warning": return "!";
    case "danger": return "×";
    case "info": return "i";
    default: return "•";
  }
}

export const markerSpec: ComponentSpec = {
  name: "marker",
  states: ["default", "info", "success", "warning", "danger"],
  aria: {
    text: "the label is always visible text (e.g. \"Saved\", \"3 errors\", \"Overdue\") — status is never colour, dot or icon alone",
    icon: "the variant glyph/dot is decorative (aria-hidden); screen readers read the label text",
    interactive: "Marker is plain inline text, never a button, link or chip target; wrap a real control around it only when the whole control is labelled",
  },
  keyboard: [
    "Marker is not focusable and has no keyboard behaviour; it only labels state inline",
    "When the marked state changes and must announce, put the Marker inside a polite live region owned by the surrounding status area",
  ],
  agentRules: [
    'Import from the framework package root: import { Marker } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass label text naming the state; variant default/info/success/warning/danger only tints it — never ship a colour-only dot.",
    "Sizes sm/md match surrounding text; keep the Marker next to the thing it describes so the association reads in order.",
    "Use Badge for a standalone status pill and Alert/Toast for messages; Marker is the inline annotation beside a label, row or field.",
    "React Native: inline View + Text with the label as its accessibilityLabel; the glyph is hidden from assistive tech.",
    "Style only through semantic tokens (--sb-accent, --sb-success, --sb-warning, --sb-danger, --sb-muted); never hard-code colours.",
  ],
};

export function markerClassName(
  variant: MarkerVariant = "default", size: MarkerSize = "md", extra?: string,
): string {
  return ["sb-marker", `sb-marker--${variant}`, `sb-marker--${size}`, extra]
    .filter(Boolean).join(" ");
}
