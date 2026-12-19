import { h } from "vue";
import { Badge } from "../src/index.js";
export default { title: "Components/Badge", component: Badge };
export const Variants = () => h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" },
  (["default", "secondary", "outline", "success", "warning", "danger"] as const).map((variant) =>
    h(Badge, { variant }, () => variant[0].toUpperCase() + variant.slice(1))));
