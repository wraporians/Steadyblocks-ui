import type { ComponentSpec } from "./spec.js";

export const radioGroupOrientations = ["vertical", "horizontal"] as const;
export type RadioGroupOrientation = (typeof radioGroupOrientations)[number];

export const radioGroupSpec: ComponentSpec = {
  name: "radio-group",
  states: ["unchecked", "checked", "hover", "focus-visible", "disabled", "invalid", "required"],
  aria: {
    role: "radiogroup (native <fieldset>/<legend> + <input type=\"radio\"> sharing one name on web; accessibilityRole=\"radiogroup\"/\"radio\" on React Native)",
    "aria-checked": "implicit from the native checked state; exactly one option checked at a time",
    "aria-invalid": "true on the group when an error is shown",
    "aria-describedby": "ids of group description and error text, when present",
    label: "group label is the legend; every option has its own visible label",
  },
  keyboard: [
    "Tab reaches the checked option (or the first option when none is checked); Shift+Tab leaves the group",
    "Arrow keys move between options and select the focused option (native radio behaviour)",
    "Space selects the focused option when it is not already checked",
  ],
  agentRules: [
    'Import from the framework package root: import { RadioGroup, RadioGroupItem } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a group label (legend) plus a visible label per option; never use placeholder text as an option label.",
    "Use RadioGroup for 2-7 mutually exclusive options that should all be visible; use Select for longer lists.",
    "Give every option a stable value; control the group with value/onValueChange (React, React Native) or v-model (Vue).",
    "Keep the visible focus ring on the focused option; disabled options are skipped by arrow keys (native behaviour).",
    "Style only through semantic tokens (--sb-accent, --sb-on-accent, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function radioGroupClassName(orientation: RadioGroupOrientation = "vertical", extra?: string): string {
  return ["sb-radio-group", `sb-radio-group--${orientation}`, extra].filter(Boolean).join(" ");
}

export function radioClassName(extra?: string): string {
  return ["sb-radio", extra].filter(Boolean).join(" ");
}
