import type { ComponentSpec } from "./spec.js";

export const sliderSizes = ["sm", "md", "lg"] as const;
export type SliderSize = (typeof sliderSizes)[number];

export interface SliderRange {
  min: number;
  max: number;
  step: number;
}

/** Sanitised range: finite numbers, max above min, positive step. */
export function sliderRange(min?: number, max?: number, step?: number): SliderRange {
  const safeMin = typeof min === "number" && Number.isFinite(min) ? min : 0;
  const safeStep = typeof step === "number" && Number.isFinite(step) && step > 0 ? step : 1;
  let safeMax = typeof max === "number" && Number.isFinite(max) ? max : 100;
  if (safeMax <= safeMin) safeMax = safeMin + safeStep;
  return { min: safeMin, max: safeMax, step: safeStep };
}

function decimalsOf(step: number): number {
  const text = String(step);
  return text.includes(".") ? text.split(".")[1].length : 0;
}

/** Clamp into [min, max] and snap to the nearest step from min. */
export function clampSliderValue(
  value: number | undefined,
  min?: number,
  max?: number,
  step?: number,
): number {
  const range = sliderRange(min, max, step);
  const raw = typeof value === "number" && Number.isFinite(value) ? value : range.min;
  const snapped = range.min + Math.round((raw - range.min) / range.step) * range.step;
  const clamped = Math.min(range.max, Math.max(range.min, snapped));
  return Number(clamped.toFixed(Math.max(decimalsOf(range.step), decimalsOf(range.min))));
}

/** Fill percentage 0..100 for the track, from the clamped value. */
export function sliderPercent(value: number | undefined, min?: number, max?: number, step?: number): number {
  const range = sliderRange(min, max, step);
  const clamped = clampSliderValue(value, range.min, range.max, range.step);
  return ((clamped - range.min) / (range.max - range.min)) * 100;
}

/** One increment/decrement (React Native adjustable actions, keyboard parity). */
export function sliderStepValue(
  value: number | undefined,
  direction: 1 | -1,
  min?: number,
  max?: number,
  step?: number,
  multiplier = 1,
): number {
  const range = sliderRange(min, max, step);
  const current = clampSliderValue(value, range.min, range.max, range.step);
  return clampSliderValue(current + direction * range.step * multiplier, range.min, range.max, range.step);
}

/** Default aria-valuetext / accessibilityValue text, e.g. "40" or "40%". */
export function sliderValueText(value: number | undefined, unit?: string, min?: number, max?: number, step?: number): string {
  return `${clampSliderValue(value, min, max, step)}${unit ?? ""}`;
}

export const sliderSpec: ComponentSpec = {
  name: "slider",
  states: ["default", "hover", "focus-visible", "disabled", "invalid"],
  aria: {
    role: "slider from native <input type=\"range\"> on web; accessibilityRole=\"adjustable\" on React Native",
    label: "visible label naming what is being adjusted (e.g. \"Volume\"); the current value is shown as text next to it",
    "aria-valuetext": "formatted value with unit when valueText/unit is passed (e.g. \"40%\"), so screen readers announce meaning, not a bare number",
    "aria-invalid": "true when an error is shown; description/error wired via aria-describedby",
    disabled: "a disabled slider is not focusable or adjustable",
  },
  keyboard: [
    "Tab reaches, Shift+Tab leaves; never trap focus",
    "Arrow keys adjust by step, PageUp/PageDown by a larger step, Home/End jump to min/max (native range behaviour)",
    "On React Native, VoiceOver/TalkBack increment/decrement actions adjust by step",
  ],
  agentRules: [
    'Import from the framework package root: import { Slider } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label and show the current value as text; pass unit or valueText so the announced value carries meaning (\"40%\", not \"40\").",
    "Set min/max/step for the real range; values are clamped and snapped to step. Control with value/onValueChange (React, React Native) or v-model (Vue), or defaultValue uncontrolled.",
    "Use Slider for approximate values in a range; use Input/NativeSelect when the exact number must be typed or chosen.",
    "Keep the visible focus ring on the thumb; disabled sliders are inert.",
    "Style only through semantic tokens (--sb-accent, --sb-border, --sb-surface-raised, --sb-focus); never hard-code colours.",
  ],
};

export function sliderClassName(size: SliderSize = "md", extra?: string): string {
  return ["sb-slider", `sb-slider--${size}`, extra].filter(Boolean).join(" ");
}
