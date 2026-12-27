import type { ComponentSpec } from "./spec.js";

export const resizableDirections = ["horizontal", "vertical"] as const;
export type ResizableDirection = (typeof resizableDirections)[number];

export interface ResizablePanelData {
  id: string;
  /** Names the panel for the separator label, e.g. "Sidebar". */
  label: string;
  description?: string;
  /** Initial size as a percentage of the group. */
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
}

export const resizableDefaultStep = 2;
export const resizableLargeStep = 10;

/** Normalise panel sizes to percentages summing to 100, respecting min/max. */
export function resizableSizes(panels: readonly ResizablePanelData[], sizes?: readonly number[]): number[] {
  const count = Math.max(1, panels.length);
  const raw = panels.map((panel, i) => {
    const value = sizes?.[i] ?? panel.defaultSize;
    return typeof value === "number" && Number.isFinite(value) && value > 0
      ? value : 100 / count;
  });
  const total = raw.reduce((sum, v) => sum + v, 0) || 1;
  return raw.map((value, i) => {
    const percent = (value / total) * 100;
    const min = panels[i]?.minSize ?? 5;
    const max = panels[i]?.maxSize ?? 95;
    return Math.min(max, Math.max(min, percent));
  });
}
/**
 * Move the boundary between panel `handleIndex` and the next panel by
 * `delta` percentage points, clamped by both panels' min/max. Total stays 100
 * (before min/max clamping of the pair, which preserves the pair sum).
 */
export function resizePanels(
  panels: readonly ResizablePanelData[], sizes: readonly number[],
  handleIndex: number, delta: number,
): number[] {
  const next = resizableSizes(panels, sizes);
  if (handleIndex < 0 || handleIndex >= next.length - 1 || !Number.isFinite(delta)) return next;
  const left = panels[handleIndex];
  const right = panels[handleIndex + 1];
  const pairTotal = next[handleIndex] + next[handleIndex + 1];
  const minLeft = Math.max(left.minSize ?? 5, pairTotal - (right.maxSize ?? 95));
  const maxLeft = Math.min(left.maxSize ?? 95, pairTotal - (right.minSize ?? 5));
  const moved = Math.min(maxLeft, Math.max(minLeft, next[handleIndex] + delta));
  next[handleIndex] = moved;
  next[handleIndex + 1] = pairTotal - moved;
  return next;
}
/** Keyboard delta for a separator: arrows by step, PageUp/Down large, Home/End to min/max. */
export function resizableKeyboardDelta(
  key: string, direction: ResizableDirection = "horizontal",
): number | "min" | "max" | null {
  const decrease = direction === "horizontal" ? "ArrowLeft" : "ArrowUp";
  const increase = direction === "horizontal" ? "ArrowRight" : "ArrowDown";
  if (key === decrease) return -resizableDefaultStep;
  if (key === increase) return resizableDefaultStep;
  if (key === "PageDown") return resizableLargeStep;
  if (key === "PageUp") return -resizableLargeStep;
  if (key === "Home") return "min";
  if (key === "End") return "max";
  return null;
}
/** "Resize Sidebar" / "Sidebar size 30 percent" announcements. */
export function resizableHandleLabel(panel: ResizablePanelData): string {
  return `Resize ${panel.label}`;
}
export function resizableValueText(panel: ResizablePanelData, size: number): string {
  return `${panel.label} size ${Math.round(size)} percent`;
}

export const resizableSpec: ComponentSpec = {
  name: "resizable",
  states: ["default", "dragging", "focus-visible", "min", "max"],
  aria: {
    role: "each handle is a focusable role=separator with aria-orientation matching the group direction (horizontal group = vertical separator)",
    value: "aria-valuenow is the preceding panel size in percent, aria-valuemin/aria-valuemax its limits, aria-valuetext \"<Panel> size n percent\"",
    label: "aria-label \"Resize <panel label>\" names which panel the handle resizes; panels are labelled regions",
    drag: "pointer drag on the handle resizes live; the handle has a wide hit area even though the visible line is thin",
  },
  keyboard: [
    "Tab reaches each separator; ArrowLeft/ArrowRight (horizontal) or ArrowUp/ArrowDown (vertical) resize by 2 percent",
    "PageUp/PageDown resize by 10 percent; Home/End move the panel to its min/max size",
  ],
  agentRules: [
    'Import from the framework package root: import { Resizable } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native"); ResizablePanelGroup is an alias.',
    "Pass label naming the group, direction horizontal/vertical and panels=[{ id, label, description, defaultSize, minSize, maxSize }] (percentages); sizes/onSizesChange (Vue v-model:sizes) controlled or defaultSizes uncontrolled; renderPanel/panel slot for rich content.",
    "Set minSize so panel content stays usable; never make essential content reachable only by dragging — keyboard resize is part of the contract.",
    "React Native: flex-proportioned Views, handle Pressable with adjustable role and increment/decrement accessibility actions plus drag; value text announces the panel percentage.",
    "Style only through semantic tokens (--sb-surface, --sb-border, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function resizableClassName(
  direction: ResizableDirection = "horizontal", extra?: string,
): string {
  return ["sb-resizable", `sb-resizable--${direction}`, extra].filter(Boolean).join(" ");
}
export function resizableHandleClassName(extra?: string): string {
  return ["sb-resizable__handle", extra].filter(Boolean).join(" ");
}
export function resizablePanelClassName(extra?: string): string {
  return ["sb-resizable__panel", extra].filter(Boolean).join(" ");
}
