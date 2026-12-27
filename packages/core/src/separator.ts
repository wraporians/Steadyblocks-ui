import type { ComponentSpec } from "./spec.js";

export const separatorOrientations = ["horizontal", "vertical"] as const;
export type SeparatorOrientation = (typeof separatorOrientations)[number];

export const separatorSpec: ComponentSpec = {
  name: "separator",
  states: ["decorative (default)", "semantic"],
  aria: {
    decorative: "decorative separators are hidden from assistive tech (aria-hidden)",
    semantic: "semantic separators use role=\"separator\" with aria-orientation; horizontal uses a native <hr>",
  },
  keyboard: ["Separator is not focusable and has no keyboard behaviour"],
  agentRules: [
    'Import from the framework package root: import { Separator } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Default to decorative; only mark semantic when the divider separates distinct sections for screen-reader users.",
    "Vertical separators need a sized parent (height comes from the container).",
    "Style only through semantic tokens (--sb-border); never hard-code colours.",
  ],
};

export function separatorClassName(orientation: SeparatorOrientation = "horizontal", extra?: string): string {
  return ["sb-separator", `sb-separator--${orientation}`, extra].filter(Boolean).join(" ");
}
