import type { ComponentSpec } from "./spec.js";

export const tabsOrientations = ["horizontal", "vertical"] as const;
export type TabsOrientation = (typeof tabsOrientations)[number];
export const tabsActivationModes = ["automatic", "manual"] as const;
export type TabsActivationMode = (typeof tabsActivationModes)[number];

export const tabsSpec: ComponentSpec = {
  name: "tabs",
  states: ["selected", "unselected", "hover", "focus-visible", "disabled"],
  aria: {
    tablist: "role=tablist with an accessible label naming the set; aria-orientation matches orientation",
    tab: "role=tab, aria-selected true/false, aria-controls the panel id; roving tabindex (selected tab is the tab stop)",
    tabpanel: "role=tabpanel, aria-labelledby the tab id; hidden while unselected",
  },
  keyboard: [
    "Tab reaches the selected tab, then the panel; Shift+Tab leaves the tablist",
    "ArrowRight/ArrowLeft move between tabs (horizontal), ArrowDown/ArrowUp when vertical; movement wraps and skips disabled tabs",
    "Home/End jump to the first/last enabled tab",
    "Automatic activation selects on arrow move; manual activation selects with Enter or Space",
  ],
  agentRules: [
    'Import from the framework package root: import { Tabs, TabsList, TabsTrigger, TabsContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Give every tab a stable value and a short visible label; label the tablist (label prop) naming the set.",
    "Control with value/onValueChange (React/RN) or v-model (Vue), or defaultValue uncontrolled; without either the first enabled tab is selected.",
    "Tabs switch views in place — never use tabs for page navigation (use links) or for steps that must be completed in order.",
    "Keep panels mounted only as hidden; do not put required form fields in an unselected panel.",
    "Style only through semantic tokens (--sb-accent, --sb-text, --sb-muted, --sb-border, --sb-focus); selected state is weight + underline, never colour alone.",
  ],
};

export function tabsClassName(orientation: TabsOrientation = "horizontal", extra?: string): string {
  return ["sb-tabs", `sb-tabs--${orientation}`, extra].filter(Boolean).join(" ");
}
export function tabsListClassName(extra?: string): string {
  return ["sb-tabs__list", extra].filter(Boolean).join(" ");
}
export function tabsTriggerClassName(extra?: string): string {
  return ["sb-tabs__trigger", extra].filter(Boolean).join(" ");
}
export function tabsContentClassName(extra?: string): string {
  return ["sb-tabs__content", extra].filter(Boolean).join(" ");
}

export interface TabLike { value: string; disabled?: boolean }

/**
 * Tab a keyboard event should move focus to, or null when the key is not a
 * tablist navigation key. Arrows follow orientation, wrap around, and skip
 * disabled tabs; Home/End jump to the first/last enabled tab.
 */
export function nextTabValue(
  tabs: TabLike[],
  current: string,
  key: string,
  orientation: TabsOrientation = "horizontal",
): string | null {
  const enabled = tabs.filter((t) => !t.disabled);
  if (!enabled.length) return null;
  if (key === "Home") return enabled[0].value;
  if (key === "End") return enabled[enabled.length - 1].value;
  const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
  const backward = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
  if (key !== forward && key !== backward) return null;
  const index = enabled.findIndex((t) => t.value === current);
  if (index === -1) return key === forward ? enabled[0].value : enabled[enabled.length - 1].value;
  const delta = key === forward ? 1 : -1;
  return enabled[(index + delta + enabled.length) % enabled.length].value;
}
