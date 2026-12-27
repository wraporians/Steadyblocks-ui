import { useState } from "react";
import { DatePicker } from "../src/index.js";
export default { title: "Components/DatePicker", component: DatePicker };
export const Controlled = () => {
  const [value, setValue] = useState("2026-12-21");
  return (
    <div>
      <DatePicker label="Delivery date" value={value} onValueChange={setValue}
        min="2026-12-01" max="2027-01-31" disabledDates={["2026-12-25"]} required
        description="Native input first; Calendar button opens the grid." />
      <p>Value: {value || "(empty)"}</p>
    </div>
  );
};
export const Invalid = () => (
  <DatePicker label="Delivery date" defaultValue="2026-11-30" min="2026-12-01" />
);
export const Disabled = () => (
  <DatePicker label="Delivery date" defaultValue="2026-12-21" disabled />
);
