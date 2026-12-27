import type { ComponentSpec } from "./spec.js";

export const alertVariants = ["info", "success", "warning", "danger"] as const;
export type AlertVariant = (typeof alertVariants)[number];

export const alertSpec: ComponentSpec = {
  name: "alert",
  states: ["info", "success", "warning", "danger"],
  aria: {
    role: "alert for warning/danger (assertive), status for info/success (polite) — chosen by variant",
    title: "visible title naming what happened; required, never colour or icon alone",
    description: "visible description with the detail and next step, when present",
  },
  keyboard: ["Alert is not focusable and has no keyboard behaviour; actions inside it keep their own tab order"],
  agentRules: [
    'Import from the framework package root: import { Alert, AlertTitle, AlertDescription } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a title (prop or AlertTitle) naming what happened; add a description with the detail and next step.",
    "Meaning must read in the title/description text and the variant icon — never colour alone.",
    "warning/danger announce assertively (role=alert); info/success announce politely (role=status). Do not override the role to make routine messages interrupt.",
    "Render the alert when the message occurs; a permanently-mounted empty live region announces nothing useful.",
    "Style only through semantic tokens (--sb-accent, --sb-success, --sb-warning, --sb-danger, --sb-border); never hard-code colours.",
  ],
};

export function alertClassName(variant: AlertVariant = "info", extra?: string): string {
  return ["sb-alert", `sb-alert--${variant}`, extra].filter(Boolean).join(" ");
}

/** Live-region role for a variant: urgent variants interrupt, routine ones wait. */
export function alertRole(variant: AlertVariant = "info"): "alert" | "status" {
  return variant === "warning" || variant === "danger" ? "alert" : "status";
}

/** Decorative glyph per variant; the title text carries the meaning. */
export function alertIcon(variant: AlertVariant = "info"): string {
  switch (variant) {
    case "success": return "✓";
    case "warning": return "!";
    case "danger": return "×";
    default: return "i";
  }
}
