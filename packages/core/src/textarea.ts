import type { ComponentSpec } from "./spec.js";

export const textareaSizes = ["sm", "md", "lg"] as const;
export type TextareaSize = (typeof textareaSizes)[number];

export const textareaSpec: ComponentSpec = {
  name: "textarea",
  states: ["default", "hover", "focus-visible", "disabled", "readonly", "invalid", "required"],
  aria: {
    role: "textbox (native <textarea>, multiline)",
    "aria-invalid": "true when an error is shown",
    "aria-describedby": "ids of description and error text, when present",
    label: "visible <label> associated with htmlFor/for; placeholder is never the label",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Enter inserts a newline; it never submits the form",
    "Native text editing keys (arrows, Home/End, selection) are preserved",
  ],
  agentRules: [
    'Import from the framework package root: import { Textarea } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label; never use placeholder as the only label.",
    "Pass description for format hints and error for validation messages; both are wired via aria-describedby.",
    "Set rows for the expected answer length and maxLength only with a visible counter or hint.",
    "Keep the visible focus ring; invalid state must not rely on colour alone — always show error text.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function textareaClassName(size: TextareaSize = "md", extra?: string): string {
  return ["sb-textarea", `sb-textarea--${size}`, extra].filter(Boolean).join(" ");
}
