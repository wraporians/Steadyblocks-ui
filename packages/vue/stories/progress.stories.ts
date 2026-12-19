import { h } from "vue";
import { Progress } from "../src/index.js";
export default { title: "Components/Progress", component: Progress };
export const Determinate = () => h("div", { style: "display:grid;gap:16px;max-width:360px" }, [
  h(Progress, { label: "Upload progress", value: 40 }), h(Progress, { label: "Complete", value: 100 }),
]);
export const Indeterminate = () => h("div", { style: "max-width:360px" }, [h(Progress, { label: "Loading projects" })]);
