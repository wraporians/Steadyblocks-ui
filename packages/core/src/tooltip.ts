import type { ComponentSpec } from "./spec.js";
import type { OverlayAlign, OverlaySide } from "./popover.js";

export const tooltipOpenDelay = 400;
export const tooltipCloseDelay = 0;

export const tooltipSpec: ComponentSpec = {
  name: "tooltip",
  states: ["closed", "open", "hover", "focus-visible", "disabled"],
  aria: {
    trigger: "native <button>; aria-describedby the tooltip id while it exists in the DOM",
    content: "role=tooltip; plain text only, never interactive, pointer-events none; hidden while closed",
    disabled: "a disabled trigger shows no tooltip",
  },
  keyboard: [
    "Hover or keyboard focus on the trigger shows the tooltip after openDelay (default 400ms)",
    "Moving the pointer away or blurring the trigger hides it after closeDelay",
    "Escape hides the tooltip without moving focus",
    "The tooltip itself is never focusable and contains no links, buttons or form controls",
  ],
  agentRules: [
    'Import from the framework package root: import { Tooltip, TooltipTrigger, TooltipContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Tooltip text is a short hint (a few words). It supplements the trigger label; it never replaces a visible label or an aria-label on an icon-only trigger.",
    "Never put interactive content, essential instructions or error text in a tooltip — use Popover or inline text.",
    "Control with open/onOpenChange (React/RN) or v-model:open (Vue) only when needed; normally hover/focus drives it. side top/bottom/left/right, align start/center/end.",
    "On React Native there is no hover: pressing the trigger toggles the hint and the text is also the accessibility hint path — keep it non-essential.",
    "Style only through semantic tokens (--sb-text, --sb-surface-raised, --sb-focus); never hard-code colours.",
  ],
};

export function tooltipClassName(extra?: string): string {
  return ["sb-tooltip", extra].filter(Boolean).join(" ");
}
export function tooltipTriggerClassName(extra?: string): string {
  return ["sb-tooltip__trigger", extra].filter(Boolean).join(" ");
}
export function tooltipContentClassName(side: OverlaySide = "top", align: OverlayAlign = "center", extra?: string): string {
  return ["sb-tooltip__content", `sb-overlay--${side}`, `sb-overlay--align-${align}`, extra].filter(Boolean).join(" ");
}
