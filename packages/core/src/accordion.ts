import type { ComponentSpec } from "./spec.js";

export const accordionTypes = ["single", "multiple"] as const;
export type AccordionType = (typeof accordionTypes)[number];

export const accordionSpec: ComponentSpec = {
  name: "accordion",
  states: ["collapsed", "expanded", "hover", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button> inside a heading; aria-expanded true/false, aria-controls the panel id",
    panel: "role=region, aria-labelledby the trigger id; hidden while collapsed",
    disabled: "disabled items are not focusable or toggleable",
  },
  keyboard: [
    "Enter or Space toggles the focused item (native button behaviour)",
    "ArrowDown/ArrowUp move between triggers; Home/End jump to first/last trigger",
    "Tab reaches each trigger in order; focus is never trapped",
  ],
  agentRules: [
    'Import from the framework package root: import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Give every AccordionItem a stable value and a trigger label that describes the panel; never use \"Click here\".",
    "type=single keeps one panel open (collapsible allows closing it); type=multiple opens any number. Control with value/onValueChange (React/RN) or v-model (Vue), or defaultValue uncontrolled.",
    "Set headingLevel so trigger headings fit the page outline.",
    "Do not hide content the user must see to complete a task inside a collapsed panel.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function accordionClassName(extra?: string): string {
  return ["sb-accordion", extra].filter(Boolean).join(" ");
}
export function accordionItemClassName(extra?: string): string {
  return ["sb-accordion__item", extra].filter(Boolean).join(" ");
}
export function accordionTriggerClassName(extra?: string): string {
  return ["sb-accordion__trigger", extra].filter(Boolean).join(" ");
}
export function accordionContentClassName(extra?: string): string {
  return ["sb-accordion__content", extra].filter(Boolean).join(" ");
}

/** Open values as a list, whichever shape the consumer passed. */
export function accordionOpenValues(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Next open value after toggling `item`. Single returns a string (or
 * undefined when collapsible closes the open item); multiple returns a list.
 */
export function nextAccordionValue(
  type: AccordionType,
  current: string | string[] | undefined,
  item: string,
  collapsible = true,
): string | string[] | undefined {
  const open = accordionOpenValues(current);
  if (type === "multiple") {
    return open.includes(item) ? open.filter((v) => v !== item) : [...open, item];
  }
  if (open.includes(item)) return collapsible ? undefined : item;
  return item;
}
