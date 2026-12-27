import type { ComponentSpec } from "./spec.js";

export const chartTypes = ["bar", "column"] as const;
export type ChartType = (typeof chartTypes)[number];

export interface ChartDatum {
  label: string;
  value: number;
  description?: string;
}

/** Largest absolute value, at least 1 so bar scaling never divides by zero. */
export function chartMaxValue(data: readonly ChartDatum[]): number {
  return Math.max(1, ...data.map((d) => Math.abs(Number.isFinite(d.value) ? d.value : 0)));
}
/** Bar length as a 0-100 percent of the largest absolute value. */
export function chartBarPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || max <= 0) return 0;
  return Math.min(100, Math.round((Math.abs(value) / max) * 1000) / 10);
}
export function chartValueText(datum: ChartDatum, unit?: string): string {
  return `${datum.label}: ${datum.value}${unit ? ` ${unit}` : ""}`;
}
/** Plain-language summary naming the highest and lowest points (never colour-only). */
export function chartSummaryText(data: readonly ChartDatum[], unit?: string): string {
  if (!data.length) return "No data to chart.";
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const high = sorted[0];
  const low = sorted[sorted.length - 1];
  if (data.length === 1) return `One data point: ${chartValueText(high, unit)}.`;
  return `${data.length} data points. Highest: ${chartValueText(high, unit)}. Lowest: ${chartValueText(low, unit)}.`;
}

export const chartSpec: ComponentSpec = {
  name: "chart",
  states: ["default", "empty"],
  aria: {
    role: "figure labelled by its visible title (figcaption); the bar visual is aria-hidden decoration",
    alternative: "a real data table with caption, scope=col headers and every label/value in text is always rendered — the chart is never the only way to read the numbers",
    summary: "a text summary names the highest and lowest points; values are words/numbers, never colour alone",
    empty: "empty data renders an explicit no-data message instead of blank axes",
  },
  keyboard: [
    "The visual adds no Tab stops; the data table is readable with table navigation",
    "No hover-only values: every value is in the table and summary text",
  ],
  agentRules: [
    'Import from the framework package root: import { Chart } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "title is required and names what is plotted; data=[{ label, value, description }] with finite numbers; type bar (horizontal, default) or column; unit names the measure (for example unit=\"signups\").",
    "Never encode meaning in colour alone and never hide the data table: it is the accessible alternative, not a fallback to remove.",
    "For more than one series or time axes, keep the table complete and say so in description; Chart plots one series honestly.",
    "React Native: labelled View with bar Views plus a text row per data point (label and value words); no SVG/canvas dependency.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function chartClassName(type: ChartType = "bar", extra?: string): string {
  return ["sb-chart", `sb-chart--${type}`, extra].filter(Boolean).join(" ");
}
