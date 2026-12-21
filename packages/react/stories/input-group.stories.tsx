import { useState } from "react";
import { InputGroup } from "../src/index.js";
export default { title: "Components/InputGroup", component: InputGroup };
export const Default = () => (
  <InputGroup label="Price" prefix="$" prefixLabel="US dollars" suffix="USD" inputMode="decimal" placeholder="0.00" />
);
export const Search = () => <InputGroup label="Search components" prefix="⌕" type="search" placeholder="Button, slider…" />;
export const WithError = () => (
  <InputGroup label="Weight" suffix="kg" suffixLabel="kilograms" error="Enter a weight above zero." required defaultValue="0" inputMode="decimal" />
);
export const Sizes = () => (
  <div style={{ display: "grid", gap: 12 }}>
    <InputGroup label="Small" size="sm" prefix="@" />
    <InputGroup label="Medium" prefix="@" />
    <InputGroup label="Large" size="lg" prefix="@" />
  </div>
);
export const Disabled = () => <InputGroup label="Coupon" prefix="%" disabled defaultValue="WELCOME" />;
export const Controlled = () => {
  const [value, setValue] = useState("42");
  return (
    <div>
      <InputGroup label="Amount" prefix="$" prefixLabel="US dollars" value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" />
      <p>Amount: {value}</p>
    </div>
  );
};
