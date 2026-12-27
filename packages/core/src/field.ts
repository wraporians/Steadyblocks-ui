import type { ComponentSpec } from "./spec.js";
import { describedByIds } from "./input.js";

export const fieldOrientations = ["vertical", "horizontal"] as const;
export type FieldOrientation = (typeof fieldOrientations)[number];

export interface FieldIds {
  controlId: string;
  labelId: string;
  descriptionId?: string;
  errorId?: string;
  /** Ready to pass as aria-describedby on the control (undefined when empty). */
  describedBy?: string;
}

/**
 * Deterministic label/description/error ids for one control, plus the
 * aria-describedby value that wires description and error to it. An existing
 * aria-describedby on the control is preserved and comes first.
 */
export function fieldIds(
  controlId: string,
  options: { description?: boolean; error?: boolean; describedBy?: string } = {},
): FieldIds {
  const descriptionId = options.description ? `${controlId}-description` : undefined;
  const errorId = options.error ? `${controlId}-error` : undefined;
  return {
    controlId,
    labelId: `${controlId}-label`,
    descriptionId,
    errorId,
    describedBy: describedByIds(options.describedBy, descriptionId, errorId),
  };
}

export const fieldSpec: ComponentSpec = {
  name: "field",
  states: ["default", "invalid", "required", "disabled"],
  aria: {
    label: "visible <label> associated with the control via htmlFor/for matching its id; required * is aria-hidden, the control's native required attribute carries the meaning",
    "aria-describedby": "ids of the description and error text, wired onto the single control child (existing describedby is preserved)",
    "aria-invalid": "true on the control when an error is shown; error text also carries role=alert",
    group: "Field itself is a plain container with no role — the control inside keeps its own semantics and accessible name",
  },
  keyboard: [
    "Field adds no tab stops; Tab reaches the control inside, Shift+Tab leaves; focus is never trapped",
    "Clicking/tapping the label focuses or activates the associated control (native label behaviour)",
  ],
  agentRules: [
    'Import from the framework package root: import { Field } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Wrap exactly one control; Field wires its id, aria-describedby, aria-invalid, required and disabled from the label/description/error props — do not repeat the label inside the control.",
    "Always pass a visible label naming the data being collected; placeholder is never the label.",
    "Pass description for format hints and error for validation messages; invalid state must not rely on colour alone.",
    "On React Native there is no label element: Field renders label/description/error Text and passes accessibilityLabel/accessibilityHint to the control child.",
    "Style only through semantic tokens (--sb-text, --sb-muted, --sb-danger, --sb-focus); never hard-code colours.",
  ],
};

export function fieldClassName(orientation: FieldOrientation = "vertical", extra?: string): string {
  return ["sb-field", `sb-field--${orientation}`, extra].filter(Boolean).join(" ");
}
