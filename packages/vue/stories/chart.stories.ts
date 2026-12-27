import { h } from "vue";
import { Chart } from "../src/index.js";
export default { title: "Components/Chart", component: Chart };
const data = [
  { label: "Week 1", value: 42, description: "Launch week" },
  { label: "Week 2", value: 67 },
  { label: "Week 3", value: 58 },
];
export const Bar = () => h(Chart, {
  title: "Signups by week", unit: "signups", data,
  description: "Bars are decoration; the table below carries every value.",
});
export const Column = () => h(Chart, { title: "Signups by week", unit: "signups", type: "column", data });
export const Empty = () => h(Chart, { title: "Signups by week", unit: "signups", data: [] });
