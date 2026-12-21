import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "../src/index.js";
export default { title: "Components/ToggleGroup", component: ToggleGroup };
export const Single = () => {
  const [align, setAlign] = useState("center");
  return (
    <div>
      <ToggleGroup label="Text alignment" value={align} onValueChange={setAlign}>
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
        <ToggleGroupItem value="justify" disabled>Justify (locked)</ToggleGroupItem>
      </ToggleGroup>
      <p>Alignment: {align || "none"} · Tab in once, arrows move focus, Space presses.</p>
    </div>
  );
};
export const Multiple = () => {
  const [format, setFormat] = useState<string[]>(["bold"]);
  return (
    <div>
      <ToggleGroup label="Formatting" type="multiple" value={format} onValueChange={setFormat}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
      <p>Pressed: {format.join(", ") || "none"}</p>
    </div>
  );
};
export const VariantsAndSizes = () => (
  <div style={{ display: "grid", gap: 12 }}>
    <ToggleGroup label="Density" variant="outline" size="sm" defaultValue="compact">
      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
      <ToggleGroupItem value="roomy">Roomy</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup label="View" size="lg" defaultValue="grid">
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup label="Direction" orientation="vertical" defaultValue="up">
      <ToggleGroupItem value="up">Up</ToggleGroupItem>
      <ToggleGroupItem value="down">Down</ToggleGroupItem>
    </ToggleGroup>
  </div>
);
export const Disabled = () => (
  <ToggleGroup label="Alignment (disabled)" disabled defaultValue="left">
    <ToggleGroupItem value="left">Left</ToggleGroupItem>
    <ToggleGroupItem value="right">Right</ToggleGroupItem>
  </ToggleGroup>
);
