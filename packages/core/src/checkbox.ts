import type { ComponentSpec } from "./spec.js";

export const checkboxSizes = ["sm", "md", "lg"] as const;
export type CheckboxSize = (typeof checkboxSizes)[number];

export const checkboxSpec: ComponentSpec = {
  name: "checkbox",
  states: ["unchecked", "checked", "indeterminate", "hover", "focus-visible", "disabled", "invalid", "required"],
  aria: {
    role: "checkbox (native <input type=\"checkbox\"> on web; accessibilityRole=\"checkbox\" on React Native)",
    "aria-checked": "implicit from the native checked state; \"mixed\" when indeterminate",
    "aria-invalid": "true when an error is shown",
    "aria-describedby": "ids of description and error text, when present",
    label: "visible label text associated with the input; the whole row is the target",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Space toggles checked (native behaviour); Enter does not toggle",
  ],
  agentRules: [
    'Import from the framework package root: import { Checkbox } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label naming what is being agreed to or selected.",
    "Use indeterminate only for a parent checkbox with some (not all) children checked; it is a visual/mixed state, not a third value to submit.",
    "Checked state must read from the check mark and label, never colour alone.",
    "Keep the visible focus ring; disabled checkboxes are not focusable or toggleable.",
    "Style only through semantic tokens (--sb-accent, --sb-on-accent, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function checkboxClassName(size: CheckboxSize = "md", extra?: string): string {
  return ["sb-checkbox", `sb-checkbox--${size}`, extra].filter(Boolean).join(" ");
}
