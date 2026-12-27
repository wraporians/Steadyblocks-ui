import { Chart } from "../src/index.js";
export default { title: "Components/Chart", component: Chart };
const data = [
  { label: "Week 1", value: 42, description: "Launch week" },
  { label: "Week 2", value: 67 },
  { label: "Week 3", value: 58 },
];
export const Bar = () => (
  <Chart title="Signups by week" unit="signups" data={data}
    description="Bars are decoration; the table below carries every value." />
);
export const Column = () => <Chart title="Signups by week" unit="signups" type="column" data={data} />;
export const Empty = () => <Chart title="Signups by week" unit="signups" data={[]} />;
