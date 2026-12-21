import { useState } from "react";
import { Calendar } from "../src/index.js";
export default { title: "Components/Calendar", component: Calendar };
export const Controlled = () => {
  const [value, setValue] = useState("2026-12-21");
  return (
    <div>
      <Calendar label="Choose a delivery date" value={value} onValueChange={setValue}
        min="2026-12-01" max="2027-01-31" disabledDates={["2026-12-25", "2027-01-01"]} />
      <p>Value: {value} — arrows move, PageUp/PageDown change month, Enter selects.</p>
    </div>
  );
};
export const SundayStart = () => (
  <Calendar label="Choose a date" defaultMonth="2026-12" weekStartsOn={0} />
);
