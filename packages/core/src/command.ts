import type { ComponentSpec } from "./spec.js";
import { comboboxNextIndex, filterComboboxOptions } from "./combobox.js";
import type { ComboboxOption } from "./combobox.js";

export interface CommandItemData extends Omit<ComboboxOption, "value"> {
  id: string;
  /** Display-only shortcut hint, e.g. "⌘K" — spell it out in the label if it matters. */
  shortcut?: string;
}

function asOptions(items: readonly CommandItemData[]): ComboboxOption[] {
  return items.map((item) => ({ ...item, value: item.id }));
}
/** Filter commands by label/description/group/keywords (same rules as Combobox). */
export function filterCommandItems(
  items: readonly CommandItemData[], query: string,
): CommandItemData[] {
  const kept = new Set(filterComboboxOptions(asOptions(items), query).map((o) => o.value));
  return items.filter((item) => kept.has(item.id));
}
/** Next enabled command index for arrows/Home/End. */
export function commandNextIndex(
  items: readonly CommandItemData[], current: number, key: string,
): number {
  return comboboxNextIndex(asOptions(items), current, key);
}
/** Groups in first-seen order with their items, for grouped rendering. */
export function commandGroups(
  items: readonly CommandItemData[],
): Array<{ group?: string; items: CommandItemData[] }> {
  const groups: Array<{ group?: string; items: CommandItemData[] }> = [];
  for (const item of items) {
    const existing = groups.find((g) => g.group === item.group);
    if (existing) existing.items.push(item);
    else groups.push({ group: item.group, items: [item] });
  }
  return groups;
}

export const commandSpec: ComponentSpec = {
  name: "command",
  states: ["closed", "open", "filtered", "empty", "disabled-item"],
  aria: {
    role: "modal dialog (native <dialog> showModal on web, Modal on React Native) labelled by its title, containing a combobox search input and a listbox of commands",
    listbox: "search input has role=combobox, aria-expanded=true while open, aria-controls the listbox and aria-activedescendant the highlighted command; options carry aria-selected when highlighted",
    groups: "grouped commands sit in role=group with the group name as label; shortcut hints are aria-hidden decoration unless spelled out",
    empty: "no matches shows emptyText as text and announces it politely — never a blank dialog",
    focus: "focus moves to the search input on open, is trapped while open, and returns to the trigger on close (select, Escape or backdrop)",
  },
  keyboard: [
    "Optional Cmd/Ctrl+K opens the palette when shortcut is enabled; the trigger button always works without it",
    "Typing filters; ArrowDown/ArrowUp move the highlight (wrapping, skipping disabled), Home/End jump",
    "Enter runs the highlighted command and closes; Escape closes without running anything",
  ],
  agentRules: [
    'Import from the framework package root: import { Command } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Pass title naming the palette, items=[{ id, label, description, group, keywords, shortcut, disabled }] and onSelect(item) (Vue @select); open/defaultOpen + onOpenChange (Vue v-model:open) or triggerLabel for a built-in trigger button.",
    "Labels are verbs naming the outcome (\"Create project\", not \"Project\"); destructive commands say so in the label. Every command must also be reachable outside the palette.",
    "shortcut enables Cmd/Ctrl+K — check it does not clash with the host app before enabling.",
    "React Native: Modal palette with TextInput filter and >=44dp command Pressables (button role, disabled state); Android back closes without selecting.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function commandClassName(extra?: string): string {
  return ["sb-command", extra].filter(Boolean).join(" ");
}
export function commandItemClassName(extra?: string): string {
  return ["sb-command__item", extra].filter(Boolean).join(" ");
}
