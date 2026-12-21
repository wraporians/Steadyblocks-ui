import type { ComponentSpec } from "./spec.js";

export const labelSpec: ComponentSpec = {
  name: "label",
  states: ["default", "required", "disabled"],
  aria: {
    role: "native <label>; clicking it focuses/activates the associated control",
    association: "htmlFor/for must match the control's id; wrapping the control also associates",
    required: "visual * is aria-hidden; the control's native required attribute carries the meaning",
  },
  keyboard: ["Label is not focusable; it enlarges the control's click/tap target"],
  agentRules: [
    'Import from the framework package root: import { Label } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Every form control needs a visible label; placeholder is never the label.",
    "Pass htmlFor (React) / for (Vue) matching the control id, or wrap the control.",
    "On React Native there is no label element: Label renders Text, and the control still needs accessibilityLabel.",
    "Style only through semantic tokens (--wc-text, --wc-muted, --wc-danger); never hard-code colours.",
  ],
};

export function labelClassName(extra?: string): string {
  return ["wc-label", extra].filter(Boolean).join(" ");
}
