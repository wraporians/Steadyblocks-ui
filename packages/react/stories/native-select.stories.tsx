import { useState } from "react";
import { NativeSelect } from "../src/index.js";
const countries = [
  { value: "in", label: "India" },
  { value: "ae", label: "United Arab Emirates" },
  { value: "sg", label: "Singapore", disabled: true },
  { value: "us", label: "United States" },
];
export default { title: "Components/NativeSelect", component: NativeSelect };
export const Default = () => <NativeSelect label="Country" placeholder="Choose a country" options={countries} required />;
export const Selected = () => <NativeSelect label="Country" options={countries} defaultValue="in" description="Singapore is unavailable right now." />;
export const WithError = () => <NativeSelect label="Country" placeholder="Choose a country" options={countries} error="Choose a country to continue." required />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 12 }}>
    <NativeSelect label="Small" size="sm" options={countries} defaultValue="in" />
    <NativeSelect label="Medium" options={countries} defaultValue="in" />
    <NativeSelect label="Large" size="lg" options={countries} defaultValue="in" />
  </div>
);
export const Disabled = () => <NativeSelect label="Country" options={countries} defaultValue="in" disabled />;
export const Controlled = () => {
  const [value, setValue] = useState("");
  return (
    <div>
      <NativeSelect label="Country" placeholder="Choose a country" options={countries} value={value} onValueChange={setValue} />
      <p>Selected: {value || "(none)"}</p>
    </div>
  );
};
export const OptionChildren = () => (
  <NativeSelect label="Theme" defaultValue="comfort-sage">
    <option value="comfort-sage">Comfort Sage</option>
    <option value="ocean-depth">Ocean Depth</option>
  </NativeSelect>
);
