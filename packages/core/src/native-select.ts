import type { ComponentSpec } from "./spec.js";

export const nativeSelectSizes = ["sm", "md", "lg"] as const;
export type NativeSelectSize = (typeof nativeSelectSizes)[number];

export interface NativeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Human-readable problems with an option list (empty list, blank labels,
 * duplicate values). Adapters render what they are given; agents and tests
 * use this to catch lists that would announce badly.
 */
export function nativeSelectOptionIssues(options: readonly NativeSelectOption[] | undefined): string[] {
  if (!options || options.length === 0) return ["NativeSelect needs at least one option."];
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const option of options) {
    if (!option.label || !option.label.trim()) {
      issues.push(`Option with value "${option.value}" has a blank label.`);
    }
    if (seen.has(option.value)) issues.push(`Duplicate option value "${option.value}".`);
    seen.add(option.value);
  }
  return issues;
}

/**
 * The placeholder option: empty value, shown until a real choice is made.
 * It is disabled when the field is required (no empty submission), and
 * selectable as "no choice" when it is not.
 */
export function nativeSelectPlaceholderOption(
  placeholder: string,
  required?: boolean,
): NativeSelectOption {
  return { value: "", label: placeholder, disabled: Boolean(required) };
}

/** True when value is the placeholder or one of the enabled/disabled options. */
export function nativeSelectValueIsValid(
  value: string | undefined,
  options: readonly NativeSelectOption[] | undefined,
): boolean {
  if (value === undefined || value === "") return true;
  return Boolean(options?.some((option) => option.value === value));
}

export const nativeSelectSpec: ComponentSpec = {
  name: "native-select",
  states: ["default", "hover", "focus-visible", "disabled", "invalid", "required"],
  aria: {
    role: "combobox/listbox from the native <select> element — the platform picker, type-ahead and keyboard behaviour come free",
    label: "visible <label> associated via htmlFor/for; placeholder option is never the label",
    "aria-invalid": "true when an error is shown; description/error wired via aria-describedby",
    disabled: "disabled options stay visible but cannot be chosen (native behaviour); a disabled select is not focusable",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Arrow keys, type-ahead, Enter/Space and Escape behave as the native platform select (do not reimplement them)",
  ],
  agentRules: [
    'Import from the framework package root: import { NativeSelect } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label; use placeholder only as the empty first option (e.g. \"Choose a country\"), never as the label.",
    "Give every option a stable value and a plain-text label; mark unavailable choices disabled instead of removing them when the reason matters.",
    "Control with value/onValueChange (React, React Native) or v-model (Vue), or defaultValue uncontrolled.",
    "Use NativeSelect for long lists and platform pickers; RadioGroup for 2-7 options that should all stay visible.",
    "On React Native there is no native select element: the adapter renders a labelled option list with radio semantics — do not invent a picker import.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function nativeSelectClassName(size: NativeSelectSize = "md", extra?: string): string {
  return ["sb-native-select", `sb-native-select--${size}`, extra].filter(Boolean).join(" ");
}
