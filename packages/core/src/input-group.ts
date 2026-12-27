import type { ComponentSpec } from "./spec.js";

export const inputGroupSizes = ["sm", "md", "lg"] as const;
export type InputGroupSize = (typeof inputGroupSizes)[number];
export const inputGroupAddonPositions = ["start", "end"] as const;
export type InputGroupAddonPosition = (typeof inputGroupAddonPositions)[number];

export const inputGroupSpec: ComponentSpec = {
  name: "input-group",
  states: ["default", "hover", "focus-visible", "disabled", "readonly", "invalid", "required"],
  aria: {
    group: "role=group labelled by the visible label (aria-labelledby), so the addons and input announce as one named unit",
    input: "native <input> keeping its own accessible name from the visible label; addons never replace the label",
    addon: "decorative addons are aria-hidden; a meaningful addon passes prefixLabel/suffixLabel, which is wired to the input via aria-describedby as visually-hidden text",
    "aria-invalid": "true on the input when an error is shown",
    "aria-describedby": "ids of description, error and any labelled addons, when present",
  },
  keyboard: [
    "Tab reaches the input (addons are not tab stops unless they are real buttons/links the consumer renders); Shift+Tab leaves; never trap focus",
    "Native text editing keys are preserved; clicking an addon focuses the input",
  ],
  agentRules: [
    'Import from the framework package root: import { InputGroup } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass a visible label naming the value (e.g. \"Price\"); a currency symbol addon is not the label.",
    "Keep addons short and decorative (aria-hidden) or label them with prefixLabel/suffixLabel (e.g. prefix \"$\" prefixLabel=\"US dollars\"); interactive addons must be real buttons with their own label.",
    "Pass description/error so aria-describedby and aria-invalid wire automatically; invalid never relies on colour alone.",
    "Set type, autoComplete, inputMode and name on the input for the data being collected.",
    "Style only through semantic tokens (--sb-surface, --sb-surface-raised, --sb-text, --sb-muted, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function inputGroupClassName(size: InputGroupSize = "md", extra?: string): string {
  return ["sb-input-group", `sb-input-group--${size}`, extra].filter(Boolean).join(" ");
}
export function inputGroupAddonClassName(position: InputGroupAddonPosition = "start", extra?: string): string {
  return ["sb-input-group__addon", `sb-input-group__addon--${position}`, extra].filter(Boolean).join(" ");
}
