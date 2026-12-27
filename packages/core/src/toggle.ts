import type { ComponentSpec } from "./spec.js";

export const toggleVariants = ["default", "outline", "ghost"] as const;
export type ToggleVariant = (typeof toggleVariants)[number];
export const toggleSizes = ["sm", "md", "lg"] as const;
export type ToggleSize = (typeof toggleSizes)[number];

export const toggleSpec: ComponentSpec = {
  name: "toggle",
  states: ["pressed", "unpressed", "hover", "focus-visible", "disabled"],
  aria: {
    role: "native <button> with aria-pressed true/false (accessibilityState selected on React Native)",
    label: "visible label naming what is toggled; icon-only toggles require aria-label/accessibilityLabel",
  },
  keyboard: [
    "Enter or Space toggles pressed state (native button behaviour)",
    "Tab reaches, Shift+Tab leaves; never trap focus",
  ],
  agentRules: [
    'Import from the framework package root: import { Toggle } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Use Toggle for a pressed/unpressed command (Bold, Mute, Favourite); use Switch for a setting that applies immediately, Checkbox when submitted with a form.",
    "Always give a visible label, or aria-label/accessibilityLabel for icon-only toggles.",
    "Control with pressed/onPressedChange (React/RN) or v-model (Vue), or defaultPressed uncontrolled.",
    "Pressed state is fill + weight + aria-pressed — never colour alone; disabled toggles are not focusable or toggleable.",
    "Style only through semantic tokens (--sb-accent, --sb-on-accent, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function toggleClassName(
  variant: ToggleVariant = "default",
  size: ToggleSize = "md",
  extra?: string,
): string {
  return ["sb-toggle", `sb-toggle--${variant}`, `sb-toggle--${size}`, extra].filter(Boolean).join(" ");
}
