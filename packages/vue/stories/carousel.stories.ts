import { defineComponent, h, ref } from "vue";
import { Carousel } from "../src/index.js";
export default { title: "Components/Carousel", component: Carousel };
const items = [
  { id: "alpha", title: "Alpha", description: "First featured project." },
  { id: "beta", title: "Beta", description: "Second featured project." },
  { id: "gamma", title: "Gamma", description: "Third featured project." },
];
export const Controlled = () => defineComponent({
  setup() {
    const index = ref(0);
    return () => h("div", null, [
      h(Carousel, {
        label: "Featured projects", items, index: index.value,
        "onUpdate:index": (next: number) => { index.value = next; },
      }),
      h("p", null, `Index: ${index.value}`),
    ]);
  },
});
export const LoopAutoPlay = () => h(Carousel,
  { label: "Featured projects", items, loop: true, autoPlay: 5000 });
