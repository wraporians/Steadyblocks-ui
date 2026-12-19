import { h } from "vue";
import { Skeleton } from "../src/index.js";
export default { title: "Components/Skeleton", component: Skeleton };
export const CardLoading = () => h("div", { "aria-busy": "true", style: "display:grid;gap:10px;max-width:320px" }, [
  h(Skeleton, { variant: "circular", width: 40 }), h(Skeleton, { variant: "text", width: "70%" }),
  h(Skeleton, { variant: "text", width: "45%" }), h(Skeleton, { height: 96 }),
]);
