import type { ComponentSpec } from "./spec.js";

export const inputSizes = ["sm", "md", "lg"] as const;
export type InputSize = (typeof inputSizes)[number];

export const inputSpec: ComponentSpec = {
  name: "input",
  states: ["default", "hover", "focus-visible", "disabled", "readonly", "invalid", "required"],
  aria: {
    role: "textbox (native <input>)",
    "aria-invalid": "true when an error is shown",
    "aria-describedby": "ids of description and error text, when present",
    "aria-required": "mirrors the native required attribute",
    label: "visible <label> associated with htmlFor/for; placeholder is never the label",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Native text editing keys (arrows, Home/End, selection) are preserved",
    "Enter submits only when the input is inside a form with a submit control",
  ],
  agentRules: [
    'Import from the framework package root: import { Input } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label; never use placeholder as the only label.",
    "Pass description for format hints and error for validation messages; both are wired via aria-describedby.",
    "Set type, autoComplete, inputMode and name for the data being collected (email, tel, one-time-code, etc.).",
    "Keep the visible focus ring; invalid state must not rely on colour alone — always show error text.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function inputClassName(size: InputSize = "md", extra?: string): string {
  return ["sb-input", `sb-input--${size}`, extra].filter(Boolean).join(" ");
}

/** Join description/error ids into an aria-describedby value, dropping empties. */
export function describedByIds(...ids: Array<string | undefined | false>): string | undefined {
  const present = ids.filter((id): id is string => Boolean(id));
  return present.length ? present.join(" ") : undefined;
}
