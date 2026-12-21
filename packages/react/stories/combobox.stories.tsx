import { useState } from "react";
import { Combobox } from "../src/index.js";
export default { title: "Components/Combobox", component: Combobox };
const options = [
  { value: "react", label: "React", group: "Web", description: "UI library" },
  { value: "vue", label: "Vue", group: "Web", description: "Progressive framework" },
  { value: "svelte", label: "Svelte", group: "Web", disabled: true, description: "Adapter planned" },
  { value: "rn", label: "React Native", group: "Mobile", description: "Native apps" },
];
export const Controlled = () => {
  const [value, setValue] = useState("");
  return (
    <div>
      <Combobox label="Framework" options={options} value={value}
        onValueChange={setValue} description="Type to filter, arrows + Enter to choose."
        emptyText="No frameworks match" />
      <p>Value: {value || "(none)"}</p>
    </div>
  );
};
export const WithError = () => (
  <Combobox label="Framework" options={options} required error="Choose a framework." />
);
