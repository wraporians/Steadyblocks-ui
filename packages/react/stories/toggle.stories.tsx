import { useState } from "react";
import { Toggle } from "../src/index.js";
export default { title: "Components/Toggle", component: Toggle };
export const Default = () => <Toggle>Bold</Toggle>;
export const Pressed = () => <Toggle defaultPressed>Bold</Toggle>;
export const Variants = () => (
  <div style={{ display: "flex", gap: 8 }}>
    <Toggle defaultPressed>Default</Toggle>
    <Toggle variant="outline" defaultPressed>Outline</Toggle>
    <Toggle variant="ghost" defaultPressed>Ghost</Toggle>
    <Toggle variant="outline">Unpressed</Toggle>
  </div>
);
export const Sizes = () => (
  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
    <Toggle size="sm" defaultPressed>Small</Toggle>
    <Toggle defaultPressed>Medium</Toggle>
    <Toggle size="lg" defaultPressed>Large</Toggle>
  </div>
);
export const Disabled = () => (
  <div style={{ display: "flex", gap: 8 }}>
    <Toggle disabled>Disabled off</Toggle>
    <Toggle disabled defaultPressed>Disabled on</Toggle>
  </div>
);
export const Controlled = () => {
  const [pressed, setPressed] = useState(true);
  return (
    <div>
      <Toggle pressed={pressed} onPressedChange={setPressed}>Mute</Toggle>
      <p>Pressed: {String(pressed)}</p>
    </div>
  );
};
