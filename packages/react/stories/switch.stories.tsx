import { useState } from "react";
import { Switch } from "../src/index.js";
export default { title: "Components/Switch", component: Switch };
export const Default = () => <Switch label="Email notifications" description="Applies immediately." />;
export const On = () => <Switch label="Dark mode" defaultChecked />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 4 }}>
    <Switch label="Small" size="sm" defaultChecked />
    <Switch label="Medium" defaultChecked />
    <Switch label="Large" size="lg" defaultChecked />
  </div>
);
export const Disabled = () => (
  <div style={{ display: "grid", gap: 4 }}>
    <Switch label="Disabled off" disabled />
    <Switch label="Disabled on" disabled defaultChecked />
  </div>
);
export const Controlled = () => {
  const [on, setOn] = useState(true);
  return (
    <div>
      <Switch label="Controlled" checked={on} onChange={(e) => setOn(e.target.checked)} />
      <p>On: {String(on)}</p>
    </div>
  );
};
