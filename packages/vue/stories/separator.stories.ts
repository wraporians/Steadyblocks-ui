import { h } from "vue";
import { Separator } from "../src/index.js";
export default { title: "Components/Separator", component: Separator };
export const Horizontal = () => h("div", { style: "max-width:320px" }, [h("p", null, "Above"), h(Separator), h("p", null, "Below")]);
export const Vertical = () => h("div", { style: "display:flex;gap:16px;height:40px;align-items:center" },
  [h("span", null, "Left"), h(Separator, { orientation: "vertical" }), h("span", null, "Right")]);
