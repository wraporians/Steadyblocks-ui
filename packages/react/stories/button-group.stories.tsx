import { useState } from "react";
import { Button, ButtonGroup, ButtonGroupSeparator, Toggle } from "../src/index.js";
export default { title: "Components/ButtonGroup", component: ButtonGroup };
export const Default = () => (
  <ButtonGroup label="Document actions">
    <Button variant="secondary">Save</Button>
    <Button variant="secondary">Share</Button>
    <Button variant="secondary">Export</Button>
  </ButtonGroup>
);
export const Alignment = () => {
  const [align, setAlign] = useState("left");
  return (
    <div>
      <ButtonGroup label="Text alignment">
        {["left", "center", "right"].map((value) => (
          <Toggle key={value} variant="outline" pressed={align === value} onPressedChange={() => setAlign(value)}>
            {value[0].toUpperCase() + value.slice(1)}
          </Toggle>
        ))}
      </ButtonGroup>
      <p>Alignment: {align}</p>
    </div>
  );
};
export const Vertical = () => (
  <ButtonGroup label="View options" orientation="vertical">
    <Button variant="secondary">List</Button>
    <Button variant="secondary">Grid</Button>
    <Button variant="secondary" disabled>Map (disabled)</Button>
  </ButtonGroup>
);
export const WithSeparator = () => (
  <ButtonGroup label="History">
    <Button variant="secondary">Undo</Button>
    <ButtonGroupSeparator />
    <Button variant="secondary">Redo</Button>
  </ButtonGroup>
);
export const Sizes = () => (
  <div style={{ display: "grid", gap: 12 }}>
    <ButtonGroup label="Small actions"><Button variant="secondary" size="sm">One</Button><Button variant="secondary" size="sm">Two</Button></ButtonGroup>
    <ButtonGroup label="Large actions"><Button variant="secondary" size="lg">One</Button><Button variant="secondary" size="lg">Two</Button></ButtonGroup>
  </div>
);
