import type { ComponentSpec } from "./spec.js";

export const progressSpec: ComponentSpec = {
  name: "progress",
  states: ["determinate (value/max)", "indeterminate (no value)"],
  aria: {
    role: "role=\"progressbar\" with aria-valuemin, aria-valuemax and aria-valuenow when determinate",
    label: "requires an accessible label naming what is progressing (aria-label or aria-labelledby)",
    indeterminate: "omit aria-valuenow when indeterminate; never fake a percentage",
  },
  keyboard: ["Progress is not focusable and has no keyboard behaviour"],
  agentRules: [
    'Import from the framework package root: import { Progress } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always label it (aria-label=\"Upload progress\"); an unlabelled progressbar is meaningless to screen readers.",
    "Use indeterminate only when progress genuinely cannot be measured.",
    "Style only through semantic tokens (--sb-accent on --sb-border track); never hard-code colours.",
  ],
};

/** Clamped 0-100 percentage; indeterminate (null/undefined value) returns null. */
export function progressPercent(value?: number | null, max = 100): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const safeMax = max > 0 ? max : 100;
  return Math.min(100, Math.max(0, (value / safeMax) * 100));
}

export function progressClassName(extra?: string): string {
  return ["sb-progress", extra].filter(Boolean).join(" ");
}
