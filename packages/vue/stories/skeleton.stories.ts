import { defineComponent, h, onBeforeUnmount, onMounted, ref } from "vue";
import { Skeleton, SkeletonRegion } from "../src/index.js";
export default { title: "Components/Skeleton", component: Skeleton };
export const CardLoading = () => h("div", { "aria-busy": "true", style: "display:grid;gap:10px;max-width:320px" }, [
  h(Skeleton, { variant: "circular", width: 40 }), h(Skeleton, { variant: "text", width: "70%" }),
  h(Skeleton, { variant: "text", width: "45%" }), h(Skeleton, { height: 96 }),
]);

export const Handoff = defineComponent({
  setup() {
    const loading = ref(true);
    let t: ReturnType<typeof setTimeout> | undefined;
    onMounted(() => { t = setTimeout(() => { loading.value = false; }, 1200); });
    onBeforeUnmount(() => clearTimeout(t));
    return () => h("div", { style: "max-width:320px" }, [
      h(SkeletonRegion, { loading: loading.value, label: "Loading profile", minHeight: 96 }, {
        fallback: () => h("div", { style: "display:grid;gap:10px" }, [
          h(Skeleton, { variant: "circular", width: 40 }),
          h(Skeleton, { variant: "text", width: "70%" }),
          h(Skeleton, { variant: "text", width: "45%" }),
        ]),
        default: () => h("div", { style: "display:grid;gap:10px" }, [
          h("strong", "Suraj Sanwal"), h("span", "Senior Experience Engineer"), h("span", "Delhi NCR"),
        ]),
      }),
    ]);
  },
});
