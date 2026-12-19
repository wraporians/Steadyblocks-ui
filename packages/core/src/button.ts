export const buttonVariants = ["primary", "secondary", "ghost", "danger"] as const;
export type ButtonVariant = (typeof buttonVariants)[number];
export const buttonSizes = ["sm", "md", "lg"] as const;
export type ButtonSize = (typeof buttonSizes)[number];
export interface ComponentSpec { name: string; states: string[]; aria: Record<string, string>; keyboard: string[]; agentRules: string[]; }
export const buttonSpec: ComponentSpec = {
  name: "button",
  states: ["default", "hover", "focus-visible", "active", "disabled", "loading"],
  aria: { role: "button (native <button>)", "aria-busy": "true while loading", "aria-label": "required for icon-only buttons" },
  keyboard: ["Enter activates", "Space activates", "Tab reaches, Shift+Tab leaves; never trap focus"],
  agentRules: [
    'Import from the framework package root: import { Button } from "@wrapcraft/react" (or "@wrapcraft/vue").',
    "Use a native button element; never a clickable div.",
    "Default type is \"button\"; set type=\"submit\" only inside a form that should submit.",
    "Icon-only buttons must have an aria-label.",
    "While loading, keep the label visible, set aria-busy, and disable activation.",
    "Style only through semantic tokens (--wc-accent, --wc-on-accent, --wc-focus); never hard-code colours.",
    "Keep the visible focus ring; do not remove outlines.",
  ],
};
export function buttonClassName(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string): string {
  return ["wc-button", `wc-button--${variant}`, `wc-button--${size}`, extra].filter(Boolean).join(" ");
}
