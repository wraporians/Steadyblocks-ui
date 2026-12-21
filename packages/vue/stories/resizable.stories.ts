import { defineComponent, h, ref } from "vue";
import { Resizable } from "../src/index.js";
export default { title: "Components/Resizable", component: Resizable };
const panels = [
  { id: "side", label: "Sidebar", description: "Navigation and filters.", defaultSize: 30, minSize: 15, maxSize: 60 },
  { id: "main", label: "Editor", description: "Main content area.", defaultSize: 70 },
];
export const Horizontal = () => defineComponent({
  setup() {
    const sizes = ref<number[]>([]);
    return () => h("div", null, [
      h(Resizable, {
        label: "Editor layout", panels,
        "onUpdate:sizes": (next: number[]) => { sizes.value = next; },
      }),
      h("p", null, `Sizes: ${sizes.value.length
        ? sizes.value.map((s) => `${Math.round(s)}%`).join(" / ") : "30% / 70%"}`),
    ]);
  },
});
export const Vertical = () => h(Resizable,
  { label: "Stacked layout", panels, direction: "vertical" });
