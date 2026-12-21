import { h, ref } from "vue";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "../src/index.js";
export default { title: "Components/Popover", component: Popover };
export const Default = () =>
  h(Popover, null, () => [
    h(PopoverTrigger, null, () => "Filters"),
    h(PopoverContent, null, () => [
      h("p", null, "Escape or a click outside closes; focus returns to the trigger."),
      h(PopoverClose, null, () => "Done"),
    ]),
  ]);
export const Sides = () =>
  h("div", { style: "display:flex;gap:48px;padding:96px" },
    (["top", "bottom", "left", "right"] as const).map((side) =>
      h(Popover, { side, defaultOpen: side === "bottom" }, () => [
        h(PopoverTrigger, null, () => side),
        h(PopoverContent, null, () => `Anchored ${side}, non-modal.`),
      ])));
export const Controlled = () => {
  const open = ref(false);
  return () => h("div", null, [
    h(Popover, { open: open.value, "onUpdate:open": (v: boolean) => (open.value = v), align: "start" }, () => [
      h(PopoverTrigger, null, () => "Share options"),
      h(PopoverContent, null, () => "Copy link"),
    ]),
    h("p", null, `Open: ${open.value}`),
  ]);
};
export const Disabled = () =>
  h(Popover, { disabled: true }, () => [
    h(PopoverTrigger, null, () => "Filters (disabled)"),
    h(PopoverContent, null, () => "Never opens while disabled."),
  ]);
