import { useState } from "react";
import { Slider } from "../src/index.js";
export default { title: "Components/Slider", component: Slider };
export const Default = () => <Slider label="Volume" unit="%" defaultValue={40} description="Arrow keys adjust by 1, Home/End jump to the ends." />;
export const Stepped = () => <Slider label="Brightness" unit="%" min={0} max={100} step={10} defaultValue={70} />;
export const Range = () => <Slider label="Temperature" unit="°C" min={16} max={30} step={0.5} defaultValue={22.5} />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16 }}>
    <Slider label="Small" size="sm" unit="%" defaultValue={30} />
    <Slider label="Medium" unit="%" defaultValue={50} />
    <Slider label="Large" size="lg" unit="%" defaultValue={80} />
  </div>
);
export const Disabled = () => <Slider label="Volume" unit="%" defaultValue={40} disabled />;
export const WithError = () => <Slider label="Budget share" unit="%" defaultValue={90} error="Keep this at 80% or below." />;
export const Controlled = () => {
  const [value, setValue] = useState(40);
  return (
    <div>
      <Slider label="Volume" value={value} onValueChange={setValue} valueText={(v) => `${v} percent`} />
      <p>Volume: {value}%</p>
    </div>
  );
};
