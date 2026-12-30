import type { ComponentSpec } from "./spec.js";

export const selectSizes = ["sm", "md", "lg"] as const;
export type SelectSize = (typeof selectSizes)[number];

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

/** Option-list problems an agent should fix before shipping (empty = valid). */
export function selectOptionIssues(options: readonly SelectOption[]): string[] {
  const issues: string[] = [];
  if (!options.length) issues.push("Select needs at least one option.");
  const seen = new Set<string>();
  for (const option of options) {
    if (!option.label?.trim()) issues.push(`Option "${option.value}" has a blank label.`);
    if (seen.has(option.value)) issues.push(`Duplicate option value "${option.value}".`);
    seen.add(option.value);
  }
  return issues;
}

export function selectSelectedOption(
  options: readonly SelectOption[], value?: string,
): SelectOption | undefined {
  return options.find((option) => option.value === value);
}

/** Next enabled option index for arrows/Home/End in the open listbox. */
export function selectNextIndex(
  options: readonly SelectOption[], current: number, key: string,
): number {
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  if (!enabled.length) return -1;
  if (key === "Home") return enabled[0];
  if (key === "End") return enabled[enabled.length - 1];
  if (key !== "ArrowDown" && key !== "ArrowUp") return current;
  const pos = enabled.indexOf(current);
  if (pos === -1) return key === "ArrowDown" ? enabled[0] : enabled[enabled.length - 1];
  const next = key === "ArrowDown" ? pos + 1 : pos - 1;
  return enabled[(next + enabled.length) % enabled.length];
}

/** Trigger text: selected label, else the placeholder (never a raw value). */
export function selectTriggerText(
  options: readonly SelectOption[], value?: string, placeholder = "Select an option",
): string {
  return selectSelectedOption(options, value)?.label ?? placeholder;
}

export const selectSpec: ComponentSpec = {
  name: "select",
  states: ["closed", "open", "hover", "focus-visible", "disabled", "invalid", "required"],
  aria: {
    role: "combobox trigger with aria-haspopup=\"listbox\"; popup is role=listbox with role=option children",
    "aria-expanded": "true while the listbox is open, on the trigger",
    "aria-activedescendant": "the highlighted option id while open; focus stays on the trigger",
    "aria-selected": "true on the chosen option, in text via the trigger label as well",
    "aria-invalid": "true when an error is shown; description/error wired via aria-describedby",
    disabled: "disabled options are skipped by arrows and never selectable; a disabled select is inert",
  },
  keyboard: [
    "Enter, Space, ArrowDown or ArrowUp opens the listbox highlighting the selected (or first enabled) option",
    "ArrowUp/ArrowDown move the highlight (wrapping, skipping disabled), Home/End jump, type-ahead matches label starts",
    "Enter/Space commits the highlighted option and closes; Escape cancels without changing the value",
    "Tab closes the listbox and moves on; focus is never trapped",
  ],
  agentRules: [
    'Import from the framework package root: import { Select } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label and options with stable values and text labels; placeholder is a prompt, not a value.",
    "Prefer NativeSelect when the platform picker is fine; use Select for grouped/described options or consistent styling.",
    "Control with value/onValueChange (React, React Native) or v-model (Vue), or defaultValue uncontrolled.",
    "Group related options with the group field; keep disabled options visible with a reason in the label when it matters.",
    "Enter motion is CSS-only and origin-aware (fade + scale .98 to 1 from the trigger edge, --sb-motion-fast); focus stays on the trigger — never delay or move it for animation, and keep data-sb-motion=none/reduced and prefers-reduced-motion instant.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function selectClassName(size: SelectSize = "md", extra?: string): string {
  return ["sb-select", `sb-select--${size}`, extra].filter(Boolean).join(" ");
}
export function selectTriggerClassName(extra?: string): string {
  return ["sb-select__trigger", extra].filter(Boolean).join(" ");
}
export function selectContentClassName(extra?: string): string {
  return ["sb-select__content", extra].filter(Boolean).join(" ");
}
export function selectOptionClassName(extra?: string): string {
  return ["sb-select__option", extra].filter(Boolean).join(" ");
}
export function selectGroupClassName(extra?: string): string {
  return ["sb-select__group", extra].filter(Boolean).join(" ");
}
