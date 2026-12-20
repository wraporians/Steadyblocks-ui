import type { ComponentSpec } from "./spec.js";

export const switchSizes = ["sm", "md", "lg"] as const;
export type SwitchSize = (typeof switchSizes)[number];

export const switchSpec: ComponentSpec = {
  name: "switch",
  states: ["off", "on", "hover", "focus-visible", "disabled"],
  aria: {
    role: "switch (native <input type=\"checkbox\" role=\"switch\"> on web; native Switch on React Native)",
    "aria-checked": "true when on, false when off — announced as on/off, not checked/unchecked",
    label: "visible label naming the setting; state change applies immediately",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Space toggles on/off (native behaviour); Enter does not toggle",
  ],
  agentRules: [
    'Import from the framework package root: import { Switch } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Use Switch for a setting that takes effect immediately; use Checkbox when the choice is submitted with a form.",
    "Always pass a visible label naming the setting (e.g. \"Email notifications\"); never label it only On/Off.",
    "Thumb position plus track colour show state — never colour alone; transition is removed under prefers-reduced-motion.",
    "Keep the visible focus ring; disabled switches are not focusable or toggleable.",
    "Style only through semantic tokens (--wc-accent, --wc-border, --wc-surface-raised, --wc-focus); never hard-code colours.",
  ],
};

export function switchClassName(size: SwitchSize = "md", extra?: string): string {
  return ["wc-switch", `wc-switch--${size}`, extra].filter(Boolean).join(" ");
}
