import type { ComponentSpec } from "./spec.js";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  group?: string;
  keywords?: string[];
}

/** Case-insensitive filter over label, description, group and keywords. */
export function filterComboboxOptions(
  options: readonly ComboboxOption[], query: string,
): ComboboxOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...options];
  return options.filter((option) =>
    [option.label, option.description, option.group, ...(option.keywords ?? [])]
      .some((text) => text?.toLowerCase().includes(needle)));
}
/** Next enabled option index for arrows/Home/End in the filtered listbox. */
export function comboboxNextIndex(
  options: readonly ComboboxOption[], current: number, key: string,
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
export function comboboxSelectedOption(
  options: readonly ComboboxOption[], value?: string,
): ComboboxOption | undefined {
  return options.find((option) => option.value === value);
}
/** Result-count announcement, e.g. "3 options available" / "No options match". */
export function comboboxStatusText(count: number): string {
  if (count === 0) return "No options match";
  return count === 1 ? "1 option available" : `${count} options available`;
}

export const comboboxSpec: ComponentSpec = {
  name: "combobox",
  states: ["closed", "open", "filtered", "empty", "disabled", "invalid", "required"],
  aria: {
    role: "text input with role=combobox, aria-autocomplete=list, aria-expanded and aria-controls pointing at a role=listbox popup of role=option children",
    "aria-activedescendant": "the highlighted option id while open; focus stays in the input so typing keeps filtering",
    "aria-selected": "true on the chosen option; the input shows its label as text",
    status: "a polite live region announces how many options match (or that none do); the empty state is text in the listbox, never a blank popup",
    "aria-invalid": "true when an error is shown; description/error wired via aria-describedby",
    disabled: "disabled options are skipped by arrows and never selectable; a disabled combobox is inert",
  },
  keyboard: [
    "Typing filters options and opens the listbox highlighting the first enabled match",
    "ArrowDown/ArrowUp move the highlight (wrapping, skipping disabled), Home/End jump to first/last match",
    "Enter commits the highlighted option and closes; Escape closes and restores the selected label; Tab closes and moves on",
  ],
  agentRules: [
    'Import from the framework package root: import { Combobox } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label and options with stable values and text labels (description/group/keywords improve filtering); placeholder is a prompt, not the label.",
    "Control with value/onValueChange (React, React Native) or v-model (Vue), or defaultValue uncontrolled. Typed text that matches no option does not become a value — use Input for free text, Select/NativeSelect for short fixed lists.",
    "emptyText names the no-match state in words; keep disabled options visible with a reason in the label/description when it matters.",
    "React Native: TextInput filter plus option Pressables (radio role, selected state, >=44dp); each option is its own focus target — there is no aria-activedescendant on native.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function comboboxClassName(extra?: string): string {
  return ["sb-combobox", extra].filter(Boolean).join(" ");
}
export function comboboxInputClassName(extra?: string): string {
  return ["sb-combobox__input", extra].filter(Boolean).join(" ");
}
export function comboboxListboxClassName(extra?: string): string {
  return ["sb-combobox__listbox", extra].filter(Boolean).join(" ");
}
export function comboboxOptionClassName(extra?: string): string {
  return ["sb-combobox__option", extra].filter(Boolean).join(" ");
}
