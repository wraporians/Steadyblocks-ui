import { h } from "vue";
import { Tooltip, TooltipContent, TooltipTrigger } from "../src/index.js";
export default { title: "Components/Tooltip", component: Tooltip };
export const Default = () =>
  h("div", { style: "padding:64px" }, [
    h(Tooltip, null, () => [
      h(TooltipTrigger, { "aria-label": "Save" }, () => "Save"),
      h(TooltipContent, null, () => "Save changes (hover or Tab to me, Escape hides)"),
    ]),
  ]);
export const Sides = () =>
  h("div", { style: "display:flex;gap:48px;padding:96px" },
    (["top", "bottom", "left", "right"] as const).map((side) =>
      h(Tooltip, { side, defaultOpen: side === "top", openDelay: 0 }, () => [
        h(TooltipTrigger, null, () => side),
        h(TooltipContent, null, () => `Hint on the ${side}`),
      ])));
export const NoDelay = () =>
  h(Tooltip, { openDelay: 0, closeDelay: 200 }, () => [
    h(TooltipTrigger, { "aria-label": "Delete" }, () => "×"),
    h(TooltipContent, null, () => "Delete — icon-only triggers still need aria-label"),
  ]);
export const Disabled = () =>
  h(Tooltip, { disabled: true }, () => [
    h(TooltipTrigger, null, () => "Save (disabled)"),
    h(TooltipContent, null, () => "Never shows while disabled."),
  ]);
