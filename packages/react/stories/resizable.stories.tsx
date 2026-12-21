import { useState } from "react";
import { Resizable } from "../src/index.js";
export default { title: "Components/Resizable", component: Resizable };
const panels = [
  { id: "side", label: "Sidebar", description: "Navigation and filters.", defaultSize: 30, minSize: 15, maxSize: 60 },
  { id: "main", label: "Editor", description: "Main content area.", defaultSize: 70 },
];
export const Horizontal = () => {
  const [sizes, setSizes] = useState<number[]>([]);
  return (
    <div>
      <Resizable label="Editor layout" panels={panels} onSizesChange={setSizes} />
      <p>Sizes: {sizes.length ? sizes.map((s) => `${Math.round(s)}%`).join(" / ") : "30% / 70%"}
        — drag the handle or focus it and use arrows.</p>
    </div>
  );
};
export const Vertical = () => (
  <Resizable label="Stacked layout" panels={panels} direction="vertical" />
);
