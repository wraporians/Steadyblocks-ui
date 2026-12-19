import { h } from "vue";
import { Spinner } from "../src/index.js";
export default { title: "Components/Spinner", component: Spinner };
export const Sizes = () => h("div", { style: "display:flex;gap:16px;align-items:center" }, [
  h(Spinner, { size: "sm", label: "Loading small" }), h(Spinner, { label: "Loading" }), h(Spinner, { size: "lg", label: "Loading large" }),
]);
