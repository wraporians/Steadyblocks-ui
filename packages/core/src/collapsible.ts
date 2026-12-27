import type { ComponentSpec } from "./spec.js";

export const collapsibleSpec: ComponentSpec = {
  name: "collapsible",
  states: ["collapsed", "expanded", "hover", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button>; aria-expanded true/false, aria-controls the content id",
    content: "role=region, aria-labelledby the trigger id; hidden while collapsed",
    disabled: "a disabled collapsible is not focusable or toggleable",
  },
  keyboard: [
    "Enter or Space toggles (native button behaviour)",
    "Tab reaches the trigger, then the expanded content; focus is never trapped",
  ],
  agentRules: [
    'Import from the framework package root: import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "The trigger label must describe what expands (e.g. \"Show advanced options\"), never \"Click here\" or a bare chevron.",
    "Control with open/onOpenChange (React/RN) or v-model:open (Vue), or defaultOpen uncontrolled.",
    "Use Collapsible for one optional region; use Accordion for a set of related sections, Dialog for tasks that must interrupt.",
    "Do not hide content the user must see to complete a task while collapsed.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function collapsibleClassName(extra?: string): string {
  return ["sb-collapsible", extra].filter(Boolean).join(" ");
}
export function collapsibleTriggerClassName(extra?: string): string {
  return ["sb-collapsible__trigger", extra].filter(Boolean).join(" ");
}
export function collapsibleContentClassName(extra?: string): string {
  return ["sb-collapsible__content", extra].filter(Boolean).join(" ");
}
