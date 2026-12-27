import type { ComponentSpec } from "./spec.js";

export const buttonGroupOrientations = ["horizontal", "vertical"] as const;
export type ButtonGroupOrientation = (typeof buttonGroupOrientations)[number];

export const buttonGroupSpec: ComponentSpec = {
  name: "button-group",
  states: ["default", "hover", "focus-visible", "disabled"],
  aria: {
    group: "role=group with an accessible label naming the set (label prop); the group itself is not focusable",
    children: "children keep their own semantics (button, toggle with aria-pressed, link); grouping adds no roles to them",
    separator: "ButtonGroupSeparator is aria-hidden decoration between attached buttons",
  },
  keyboard: [
    "Tab reaches each button in order; Enter/Space activate (native button behaviour)",
    "No roving tabindex and no arrow-key handling — that is Tabs/toolbar behaviour, not a button group",
  ],
  agentRules: [
    'Import from the framework package root: import { ButtonGroup, ButtonGroupSeparator } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass label naming the set (e.g. label=\"Text alignment\"); an unlabelled group announces as nothing.",
    "Group related actions only (2-5); orientation vertical stacks with attached borders. For switching views use Tabs, for a single on/off use Toggle.",
    "Children are real Button/Toggle/link elements — never clickable divs; disabled state belongs to the child button.",
    "Style only through semantic tokens (--sb-border, --sb-focus); attached borders/radius come from layout.css, do not re-add gaps or margins.",
  ],
};

export function buttonGroupClassName(orientation: ButtonGroupOrientation = "horizontal", extra?: string): string {
  return ["sb-button-group", `sb-button-group--${orientation}`, extra].filter(Boolean).join(" ");
}
export function buttonGroupSeparatorClassName(extra?: string): string {
  return ["sb-button-group__separator", extra].filter(Boolean).join(" ");
}
