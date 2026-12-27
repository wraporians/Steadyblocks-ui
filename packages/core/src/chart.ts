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
  // Loop, not Math.max(...spread): spreading a large series overflows the stack.
  let max = 1;
  for (const d of data) {
    const abs = Math.abs(Number.isFinite(d.value) ? d.value : 0);
    if (abs > max) max = abs;
  }
  return max;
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
  // Single pass instead of sorting a copy just to find the extremes.
  // Ties keep the first highest and last lowest, matching the old stable sort.
  let high = data[0];
  let low = data[0];
  for (const datum of data) {
    if (datum.value > high.value) high = datum;
    if (datum.value <= low.value) low = datum;
  }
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
    'Import from the framework package root: import { Chart } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "title is required and names what is plotted; data=[{ label, value, description }] with finite numbers; type bar (horizontal, default) or column; unit names the measure (for example unit=\"signups\").",
    "Never encode meaning in colour alone and never hide the data table: it is the accessible alternative, not a fallback to remove.",
    "For more than one series or time axes, keep the table complete and say so in description; Chart plots one series honestly.",
    "React Native: labelled View with bar Views plus a text row per data point (label and value words); no SVG/canvas dependency.",
    "Style only through semantic tokens (--wc-surface-raised, --wc-text, --wc-accent, --wc-focus); never hard-code colours.",
  ],
};

export function chartClassName(type: ChartType = "bar", extra?: string): string {
  return ["wc-chart", `wc-chart--${type}`, extra].filter(Boolean).join(" ");
}
