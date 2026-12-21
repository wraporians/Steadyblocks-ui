import { h } from "vue";
import { Marker } from "../src/index.js";
export default { title: "Components/Marker", component: Marker };
export const States = () => h("div", { style: "display:grid;gap:8px" }, [
  h("p", null, ["Invoice 1042 ", h(Marker, { variant: "warning", label: "Overdue" })]),
  h("p", null, ["Sync ", h(Marker, { variant: "success", label: "Saved" })]),
  h("p", null, ["Build ", h(Marker, { variant: "danger", label: "3 errors" })]),
  h("p", null, ["Release ", h(Marker, { variant: "info", label: "New" })]),
  h("p", null, ["Small: ", h(Marker, { size: "sm", variant: "success", label: "Live" })]),
]);
