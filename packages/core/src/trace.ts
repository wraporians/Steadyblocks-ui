import type { ComponentSpec } from "./spec.js";

export const traceStepStatuses = ["pending", "running", "succeeded", "failed", "skipped"] as const;
export type TraceStepStatus = (typeof traceStepStatuses)[number];

export interface TraceStepData {
  id: string;
  label: string;
  status: TraceStepStatus;
  /** Wall-clock duration of the step, when finished. */
  durationMs?: number;
  /** Short plain-text outcome shown under the label. */
  description?: string;
  /** Longer detail (tool output, error) behind the expand toggle. */
  detail?: string;
}

/** Step status in words, never a spinner/check icon or colour alone. */
export function traceStepStatusLabel(status: TraceStepStatus): string {
  switch (status) {
    case "pending": return "Pending";
    case "running": return "Running";
    case "succeeded": return "Succeeded";
    case "failed": return "Failed";
    case "skipped": return "Skipped";
  }
}

/** Duration text: 240 ms, 1.2 s, 1 min 5 s. Undefined for missing/invalid. */
export function formatTraceDuration(durationMs: number | undefined | null): string | undefined {
  if (durationMs === undefined || durationMs === null
    || !Number.isFinite(durationMs) || durationMs < 0) return undefined;
  if (durationMs < 1000) return `${Math.round(durationMs)} ms`;
  const seconds = durationMs / 1000;
  if (seconds < 60) return `${seconds.toFixed(1).replace(/\.0$/, "")} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds - minutes * 60);
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

/** Sum of known step durations; undefined when no step reports one. */
export function traceTotalDurationMs(steps: readonly TraceStepData[]): number | undefined {
  const known = steps.filter((s) => s.durationMs !== undefined && Number.isFinite(s.durationMs));
  if (!known.length) return undefined;
  return known.reduce((sum, s) => sum + (s.durationMs ?? 0), 0);
}

/** One-line summary, e.g. "3 of 5 steps succeeded, 1 failed, 1 running · 1.2 s total". */
export function traceSummary(steps: readonly TraceStepData[]): string {
  if (!steps.length) return "No steps yet";
  const count = (status: TraceStepStatus) => steps.filter((s) => s.status === status).length;
  const parts = [`${count("succeeded")} of ${steps.length} steps succeeded`];
  if (count("failed")) parts.push(`${count("failed")} failed`);
  if (count("running")) parts.push(`${count("running")} running`);
  if (count("pending")) parts.push(`${count("pending")} pending`);
  if (count("skipped")) parts.push(`${count("skipped")} skipped`);
  const total = formatTraceDuration(traceTotalDurationMs(steps));
  return total ? `${parts.join(", ")} · ${total} total` : parts.join(", ");
}

export const traceSpec: ComponentSpec = {
  name: "trace",
  states: ["pending", "running", "succeeded", "failed", "skipped", "expanded", "collapsed"],
  aria: {
    role: "region labelled by label (default \"Agent trace\") containing an ordered list of steps; summary text precedes the list",
    status: "each step shows status in words (Pending/Running/Succeeded/Failed/Skipped) plus duration text when known — never icon/colour alone",
    expandable: "steps with detail get a button aria-expanded/aria-controls naming the step; detail region is aria-labelledby that button",
    "aria-busy": "true on the region while any step is running; the summary is aria-live=polite so progress announces without chatter",
  },
  keyboard: [
    "Tab reaches each expand toggle in step order; Enter/Space expands or collapses the step detail",
    "Detail text is selectable plain text (pre-wrap); long tool output scrolls in its own bounded region",
  ],
  agentRules: [
    'Import from the framework package root: import { Trace } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "steps is data: [{ id, label, status, durationMs?, description?, detail? }] with stable ids; status pending/running/succeeded/failed/skipped.",
    "Label names the run (e.g. \"Agent trace\"); the summary line (x of y succeeded, failures, total duration) renders automatically — do not repeat it.",
    "Put raw tool output/errors in detail (expandable), the one-line outcome in description; never dump secrets or full prompts into a trace.",
    "Controlled expansion via expandedIds/onExpandedChange (Vue v-model:expanded-ids) or defaultExpandedIds uncontrolled; failed steps are good default-expanded candidates.",
    "React Native: ordered Views, expand toggles are >=44dp Pressables with accessibilityState expanded; summary is a polite live region.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-border, --sb-muted, --sb-success, --sb-danger, --sb-focus); never hard-code colours.",
  ],
};

export function traceClassName(extra?: string): string {
  return ["sb-trace", extra].filter(Boolean).join(" ");
}
export function traceStepClassName(status: TraceStepStatus, extra?: string): string {
  return ["sb-trace__step", `sb-trace__step--${status}`, extra].filter(Boolean).join(" ");
}
