import { useState } from "react";
import { Field, Input } from "../src/index.js";
export default { title: "Components/Field", component: Field };
export const Default = () => (
  <Field label="Email" description="Work email only." required>
    <input className="sb-input sb-input--md" type="email" autoComplete="email" />
  </Field>
);
export const WithError = () => (
  <Field label="Display name" error="Enter a display name." required>
    <input className="sb-input sb-input--md" type="text" autoComplete="name" />
  </Field>
);
export const Horizontal = () => (
  <Field label="Workspace" description="Shown in the sidebar." orientation="horizontal">
    <input className="sb-input sb-input--md" type="text" defaultValue="Steadyblocks" />
  </Field>
);
export const Disabled = () => (
  <Field label="Plan" description="Managed by your admin." disabled>
    <input className="sb-input sb-input--md" type="text" defaultValue="Comfort Sage" />
  </Field>
);
export const RenderProp = () => {
  const [value, setValue] = useState("");
  return (
    <div>
      <Field label="Coupon" description="Optional.">
        {(controlProps) => (
          <input {...controlProps} className="sb-input sb-input--md" value={value} onChange={(e) => setValue(e.target.value)} />
        )}
      </Field>
      <p>Value: {value || "(empty)"}</p>
    </div>
  );
};
export const WithSteadyblocksInput = () => (
  <Field label="City" description="Field owns the label; Input renders no second one.">
    <Input autoComplete="address-level2" />
  </Field>
);
