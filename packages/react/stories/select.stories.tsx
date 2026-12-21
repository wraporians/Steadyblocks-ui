import { useState } from "react";
import { Select } from "../src/index.js";
const countries = [
  { value: "in", label: "India", group: "Asia" },
  { value: "sg", label: "Singapore", group: "Asia", disabled: true },
  { value: "ae", label: "United Arab Emirates", group: "Asia" },
  { value: "us", label: "United States", group: "Americas" },
  { value: "gb", label: "United Kingdom", group: "Europe" },
];
export default { title: "Components/Select", component: Select };
export const Default = () => (
  <Select label="Country" placeholder="Choose a country" options={countries}
    description="Grouped options; Singapore is unavailable." />
);
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16 }}>
    <Select label="Small" size="sm" options={countries} defaultValue="in" />
    <Select label="Medium" options={countries} defaultValue="in" />
    <Select label="Large" size="lg" options={countries} defaultValue="in" />
  </div>
);
export const WithError = () => (
  <Select label="Country" placeholder="Choose a country" options={countries}
    required error="Choose a country to continue." />
);
export const Disabled = () => (
  <Select label="Country" options={countries} defaultValue="in" disabled />
);
export const Controlled = () => {
  const [value, setValue] = useState("in");
  return (
    <div>
      <Select label="Country" options={countries} value={value} onValueChange={setValue} />
      <p>Selected: {value}</p>
    </div>
  );
};
