import type { ComponentSpec } from "./spec.js";

/** Sanitised code length: integer clamped to 4..10, default 6. */
export function inputOTPLength(value?: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 6;
  return Math.min(10, Math.max(4, Math.round(value)));
}

/**
 * Digits only, truncated to the code length. Pasting "123 456", "123-456"
 * or a full SMS sentence's code all reduce to the digits, in order.
 */
export function sanitiseInputOTP(value: string, length = 6): string {
  return String(value ?? "").replace(/\D/g, "").slice(0, inputOTPLength(length));
}

/** One display segment per position: the digit, or "" while unfilled. */
export function inputOTPSegments(value: string, length = 6): string[] {
  const clean = sanitiseInputOTP(value, length);
  return Array.from({ length: inputOTPLength(length) }, (_, i) => clean[i] ?? "");
}

export function inputOTPComplete(value: string, length = 6): boolean {
  return sanitiseInputOTP(value, length).length === inputOTPLength(length);
}

/** Index of the segment to highlight as active, or -1 when complete. */
export function inputOTPActiveIndex(value: string, length = 6): number {
  const clean = sanitiseInputOTP(value, length);
  return clean.length >= inputOTPLength(length) ? -1 : clean.length;
}

export const inputOTPSpec: ComponentSpec = {
  name: "input-otp",
  states: ["default", "focus-visible", "disabled", "invalid", "required", "complete"],
  aria: {
    input: "one native <input> (autocomplete=one-time-code, inputMode=numeric) carrying the whole code — never one input per digit",
    label: "visible label associated with the single input; its accessible name names the code (e.g. \"Verification code\")",
    segments: "the segmented boxes are aria-hidden display only; assistive tech reads the single input value",
    "aria-invalid": "true when an error is shown; description/error wired via aria-describedby",
  },
  keyboard: [
    "Tab reaches the single input, Shift+Tab leaves; focus is never trapped and never auto-advances between boxes",
    "Typing, deleting and pasting behave like a normal text input; paste fills the whole code at once",
    "SMS autofill works through autocomplete=one-time-code (textContentType=oneTimeCode on React Native)",
  ],
  agentRules: [
    'Import from the framework package root: import { InputOTP } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label; keep autocomplete one-time-code and the numeric keyboard — do not override them away.",
    "Control with value/onValueChange (React, React Native) or v-model (Vue), or defaultValue uncontrolled; onComplete fires once the code reaches full length.",
    "Length defaults to 6 (clamped 4-10); non-digits are stripped, so validate the sanitised value, not raw keystrokes.",
    "Never build one-input-per-digit OTPs: they break paste, autofill and screen-reader announcement.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function inputOTPClassName(extra?: string): string {
  return ["sb-input-otp", extra].filter(Boolean).join(" ");
}
export function inputOTPSegmentClassName(state: { filled?: boolean; active?: boolean } = {}, extra?: string): string {
  return [
    "sb-input-otp__segment",
    state.filled ? "sb-input-otp__segment--filled" : undefined,
    state.active ? "sb-input-otp__segment--active" : undefined,
    extra,
  ].filter(Boolean).join(" ");
}
