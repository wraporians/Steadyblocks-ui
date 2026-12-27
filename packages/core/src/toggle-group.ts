import type { ComponentSpec } from "./spec.js";
import { menubarNextIndex } from "./menubar.js";
import type { MenubarItemState } from "./menubar.js";

export const toggleGroupTypes = ["single", "multiple"] as const;
export type ToggleGroupType = (typeof toggleGroupTypes)[number];
export const toggleGroupVariants = ["default", "outline"] as const;
export type ToggleGroupVariant = (typeof toggleGroupVariants)[number];
export const toggleGroupSizes = ["sm", "md", "lg"] as const;
export type ToggleGroupSize = (typeof toggleGroupSizes)[number];
export const toggleGroupOrientations = ["horizontal", "vertical"] as const;
export type ToggleGroupOrientation = (typeof toggleGroupOrientations)[number];
export type ToggleGroupItemState = MenubarItemState;

/**
 * Next pressed values after pressing `value`. Single: pressing the pressed
 * item clears it, pressing another replaces it. Multiple: toggles membership.
 */
export function toggleGroupNextValue(
  current: readonly string[], value: string, type: ToggleGroupType = "single",
): string[] {
  if (type === "multiple") {
    return current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
  }
  return current.includes(value) ? [] : [value];
}

/**
 * Next roving-focus index for arrow keys (orientation-aware), Home/End jump,
 * wrapping and skipping disabled items.
 */
export function toggleGroupNextIndex(
  items: readonly ToggleGroupItemState[], current: number, key: string,
  orientation: ToggleGroupOrientation = "horizontal",
): number {
  const mapped = orientation === "vertical"
    ? { ArrowDown: "ArrowRight", ArrowUp: "ArrowLeft" }[key] ?? key
    : key;
  return menubarNextIndex(items, current, mapped);
}

export const toggleGroupSpec: ComponentSpec = {
  name: "toggle-group",
  states: ["pressed", "unpressed", "hover", "focus-visible", "disabled"],
  aria: {
    role: "group with an accessible label; items are buttons with aria-pressed",
    "aria-label": "the group label names the set (label prop required, e.g. \"Text alignment\")",
    "aria-pressed": "true on pressed items (accessibilityState selected on React Native); single allows zero or one pressed, multiple allows any number",
    "roving tabindex": "one item is tabbable on web; arrows move focus without changing pressed state",
  },
  keyboard: [
    "Tab reaches the group once (roving tabindex); ArrowLeft/ArrowRight (ArrowUp/ArrowDown when vertical) move focus, Home/End jump",
    "Enter or Space presses/unpresses the focused item; arrow movement alone never changes the value",
    "Disabled items are skipped by arrows and cannot be pressed",
  ],
  agentRules: [
    'Import from the framework package root: import { ToggleGroup, ToggleGroupItem } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass label naming the set; icon-only items need aria-label/accessibilityLabel naming what they toggle.",
    "type=\"single\" for one-of choices that may be empty (alignment), type=\"multiple\" for independent toggles (bold/italic); use RadioGroup when exactly one value is required and submitted, Tabs for panels.",
    "Control with value/onValueChange (React, React Native; string for single, string[] for multiple) or v-model (Vue), or defaultValue uncontrolled.",
    "Pressed state is fill + weight + aria-pressed — never colour alone. React Native maps pressed to accessibilityState selected.",
    "Style only through semantic tokens (--sb-accent, --sb-on-accent, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function toggleGroupClassName(
  variant: ToggleGroupVariant = "default", size: ToggleGroupSize = "md",
  orientation: ToggleGroupOrientation = "horizontal", extra?: string,
): string {
  return ["sb-toggle-group", `sb-toggle-group--${variant}`, `sb-toggle-group--${size}`,
    `sb-toggle-group--${orientation}`, extra].filter(Boolean).join(" ");
}
export function toggleGroupItemClassName(extra?: string): string {
  return ["sb-toggle-group__item", extra].filter(Boolean).join(" ");
}
