import { useState } from "react";
import { Item, ItemGroup } from "../src/index.js";
export default { title: "Components/Item", component: Item };
export const ProjectList = () => {
  const [selected, setSelected] = useState("steadyblocks");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ItemGroup label="Projects">
        <Item variant="outline" media="W" title="Steadyblocks"
          description="Agent-ready components" meta="Updated today"
          href="#steadyblocks" selected={selected === "steadyblocks"}
          actions={<button type="button" onClick={() => setSelected("steadyblocks")}>Select</button>} />
        <Item variant="outline" media="O" title="Orbit Forge"
          description="Idle merge tycoon" meta="Paused"
          onClick={() => setSelected("orbit")} selected={selected === "orbit"} />
        <Item variant="muted" title="Archived import"
          description="Read-only static row — no Tab stop" disabled />
      </ItemGroup>
      <p>Selected: {selected} · link vs button vs static, selected has a text cue.</p>
    </div>
  );
};
export const Sizes = () => (
  <ItemGroup label="Sizes">
    <Item size="sm" title="Small row" description="Dense lists" href="#sm" />
    <Item size="md" title="Medium row" description="Default" href="#md" />
    <Item size="lg" title="Large row" description="Touch-first lists" href="#lg" />
  </ItemGroup>
);
