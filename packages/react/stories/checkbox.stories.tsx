import { useState } from "react";
import { Checkbox } from "../src/index.js";
export default { title: "Components/Checkbox", component: Checkbox };
export const Default = () => <Checkbox label="Email me product updates" description="One email a month, no spam." />;
export const Checked = () => <Checkbox label="Remember this device" defaultChecked />;
export const Indeterminate = () => <Checkbox label="Select all components" indeterminate description="Some components are selected." />;
export const WithError = () => <Checkbox label="I agree to the terms" required error="You must agree before continuing." />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 4 }}>
    <Checkbox label="Small" size="sm" defaultChecked />
    <Checkbox label="Medium" defaultChecked />
    <Checkbox label="Large" size="lg" defaultChecked />
  </div>
);
export const Disabled = () => (
  <div style={{ display: "grid", gap: 4 }}>
    <Checkbox label="Disabled unchecked" disabled />
    <Checkbox label="Disabled checked" disabled defaultChecked />
  </div>
);
export const Controlled = () => {
  const [checked, setChecked] = useState(false);
  return (
    <div>
      <Checkbox label="Controlled" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      <p>Checked: {String(checked)}</p>
    </div>
  );
};
