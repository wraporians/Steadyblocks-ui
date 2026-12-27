import type { ComponentSpec } from "./spec.js";

export const spinnerSizes = ["sm", "md", "lg"] as const;
export type SpinnerSize = (typeof spinnerSizes)[number];

export const spinnerSpec: ComponentSpec = {
  name: "spinner",
  states: ["spinning (animation removed under prefers-reduced-motion)"],
  aria: {
    role: "role=\"status\" with an accessible label, default \"Loading\"",
    decorative: "when adjacent text already announces loading, hide the spinner (aria-hidden) to avoid double announcements",
  },
  keyboard: ["Spinner is not focusable and has no keyboard behaviour"],
  agentRules: [
    'Import from the framework package root: import { Spinner } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Give the label the actual task (\"Saving\", \"Loading projects\") instead of a generic spinner.",
    "Inside a loading Button the spinner is already aria-hidden; do not add a second status.",
    "Style only through semantic tokens (--sb-accent); never hard-code colours.",
  ],
};

export function spinnerClassName(size: SpinnerSize = "md", extra?: string): string {
  return ["sb-spinner", `sb-spinner--${size}`, extra].filter(Boolean).join(" ");
}
