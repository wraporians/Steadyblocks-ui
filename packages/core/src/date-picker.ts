import type { ComponentSpec } from "./spec.js";
import {
  calendarDateLabel, isCalendarDate, isCalendarDateDisabled,
  type CalendarDate,
} from "./calendar.js";

export interface DatePickerConstraints {
  min?: CalendarDate;
  max?: CalendarDate;
  disabledDates?: readonly CalendarDate[];
}
/** Error message for a value, or null when empty/valid. Empty is not an error here (required is separate). */
export function datePickerError(
  value?: string, constraints: DatePickerConstraints = {},
): string | null {
  if (!value) return null;
  if (!isCalendarDate(value)) return "Enter a date as yyyy-mm-dd.";
  if (constraints.min && value < constraints.min) {
    return `Choose a date on or after ${calendarDateLabel(constraints.min)}.`;
  }
  if (constraints.max && value > constraints.max) {
    return `Choose a date on or before ${calendarDateLabel(constraints.max)}.`;
  }
  if (isCalendarDateDisabled(value, constraints)) return "That date is not available.";
  return null;
}
export function datePickerValueText(value?: string, locale = "en"): string {
  return value && isCalendarDate(value)
    ? calendarDateLabel(value, locale) : "No date chosen";
}

export const datePickerSpec: ComponentSpec = {
  name: "date-picker",
  states: ["default", "open", "closed", "disabled", "invalid", "required", "empty"],
  aria: {
    role: "visible label tied to a native date input (web) — the platform picker and keyboard entry always work; a toggle button opens the Calendar grid as an enhancement, never the only route",
    toggle: "calendar toggle is a button with aria-haspopup=dialog, aria-expanded and aria-controls naming the panel; Escape closes and focus returns to the toggle",
    error: "description/error wire aria-describedby; invalid values set aria-invalid and the error is role=alert text naming the constraint",
    value: "the chosen date is also shown in words (weekday, day, month, year) below the field",
  },
  keyboard: [
    "Native date input keeps its platform keyboard model; typing a full date always works",
    "Calendar toggle: Enter/Space opens; inside the grid arrows/Home/End/PageUp/PageDown move, Enter selects and closes, Escape closes without changing the value",
  ],
  agentRules: [
    'Import from the framework package root: import { DatePicker } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "label is required (visible); value/defaultValue + onValueChange (Vue v-model) are ISO yyyy-mm-dd strings; min/max/disabledDates constrain both the native input and the Calendar panel; name submits with forms on web.",
    "Use DatePicker for a form field with label/error/required; use Calendar alone for an inline always-visible picker.",
    "description/error/required/disabled follow the form contract (aria-describedby, aria-invalid); out-of-range typed dates surface the built-in error text unless error overrides it.",
    "React Native: labelled yyyy-mm-dd TextInput plus a toggle revealing the Calendar day Pressables (>=44dp); no native date-picker dependency is bundled.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function datePickerClassName(extra?: string): string {
  return ["sb-date-picker", extra].filter(Boolean).join(" ");
}
