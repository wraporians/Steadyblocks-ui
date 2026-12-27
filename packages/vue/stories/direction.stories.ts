import { defineComponent, h, ref } from "vue";
import { DirectionProvider, Item, ItemGroup, Marker, useDirection } from "../src/index.js";
import type { DirectionValue } from "@steadyblocks/core";
export default { title: "Components/Direction", component: DirectionProvider };
const Readout = defineComponent({
  setup() {
    const direction = useDirection();
    return () => h("p", null,
      `useDirection: dir=${direction.value.dir}, isRTL=${String(direction.value.isRTL)}`);
  },
});
export const Toggle = () => {
  const dir = ref<DirectionValue>("ltr");
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h("button", {
      type: "button",
      onClick: () => { dir.value = dir.value === "ltr" ? "rtl" : "ltr"; },
    }, `Switch to ${dir.value === "ltr" ? "rtl" : "ltr"}`),
    h(DirectionProvider, { dir: dir.value, lang: dir.value === "rtl" ? "ar" : "en" },
      () => [
        h(Readout),
        h(ItemGroup, { label: "Projects" }, () => [
          h(Item, {
            variant: "outline", title: "Steadyblocks",
            description: "Logical start/end flip with dir", href: "#steadyblocks",
          }),
        ]),
        h("p", null, ["Status ", h(Marker, { variant: "success", label: "Saved" })]),
      ]),
  ]);
};
export const NestedQuote = () => h("div", null, [
  h("p", null, "Embedded opposite-direction content keeps its own dir and lang:"),
  h(DirectionProvider, { dir: "rtl", lang: "ar" }, () => [h("p", null, "مرحبا بالعالم")]),
]);
