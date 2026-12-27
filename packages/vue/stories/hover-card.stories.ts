import { h } from "vue";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../src/index.js";
export default { title: "Components/HoverCard", component: HoverCard };
export const Default = () =>
  h("p", { style: "padding:64px" }, [
    "Built by ",
    h(HoverCard, null, () => [
      h(HoverCardTrigger, { href: "https://example.com/people/suraj" }, () => "@suraj"),
      h(HoverCardContent, null, () => [
        h("strong", null, "Suraj Sanwal"),
        h("p", null, "Senior Experience Engineer. Hover or focus, then Tab into the card; Escape returns focus."),
        h("a", { href: "https://example.com/people/suraj" }, "View profile"),
      ]),
    ]),
    " — the link works without the card.",
  ]);
export const Sides = () =>
  h("div", { style: "display:flex;gap:48px;padding:96px" },
    (["top", "bottom", "left", "right"] as const).map((side) =>
      h(HoverCard, { side, defaultOpen: side === "bottom", openDelay: 0 }, () => [
        h(HoverCardTrigger, { href: "https://example.com" }, () => side),
        h(HoverCardContent, null, () => `Preview anchored ${side}.`),
      ])));
export const ButtonTrigger = () =>
  h(HoverCard, { openDelay: 0 }, () => [
    h(HoverCardTrigger, null, () => "Preview repository"),
    h(HoverCardContent, null, () => "Steadyblocks — agent-ready UI components, 30 of 66 implemented."),
  ]);
