import type { ComponentSpec } from "./spec.js";

export const badgeVariants = ["default", "secondary", "outline", "danger", "success", "warning"] as const;
export type BadgeVariant = (typeof badgeVariants)[number];

export const badgeSpec: ComponentSpec = {
  name: "badge",
  states: ["default"],
  aria: {
    role: "none by default; a badge is plain text, never a button or link",
    status: "status meaning must be in the text itself, never colour alone",
  },
  keyboard: ["Badge is not focusable and has no keyboard behaviour"],
  agentRules: [
    'Import from the framework package root: import { Badge } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Never make a badge clickable; use Button for actions and a link for navigation.",
    "Status must read in the text (e.g. \"Failed\"), never colour alone.",
    "Style only through semantic tokens (--wc-accent, --wc-danger, --wc-success, --wc-warning); never hard-code colours.",
  ],
};

export function badgeClassName(variant: BadgeVariant = "default", extra?: string): string {
  return ["wc-badge", `wc-badge--${variant}`, extra].filter(Boolean).join(" ");
}
