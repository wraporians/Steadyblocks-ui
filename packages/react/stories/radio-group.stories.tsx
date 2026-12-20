import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "../src/index.js";
export default { title: "Components/RadioGroup", component: RadioGroup };
export const Default = () => (
  <RadioGroup label="Theme" description="Arrow keys move and select." defaultValue="comfort-sage">
    <RadioGroupItem value="comfort-sage" label="Comfort Sage" description="Soft green, easy on the eyes." />
    <RadioGroupItem value="ocean-depth" label="Ocean Depth" />
    <RadioGroupItem value="espresso" label="Espresso" disabled description="Coming back soon." />
  </RadioGroup>
);
export const Horizontal = () => (
  <RadioGroup label="Density" orientation="horizontal" defaultValue="comfortable">
    <RadioGroupItem value="compact" label="Compact" />
    <RadioGroupItem value="comfortable" label="Comfortable" />
    <RadioGroupItem value="spacious" label="Spacious" />
  </RadioGroup>
);
export const WithError = () => (
  <RadioGroup label="Plan" required error="Choose a plan to continue.">
    <RadioGroupItem value="starter" label="Starter" />
    <RadioGroupItem value="team" label="Team" />
  </RadioGroup>
);
export const Disabled = () => (
  <RadioGroup label="Theme" disabled defaultValue="comfort-sage">
    <RadioGroupItem value="comfort-sage" label="Comfort Sage" />
    <RadioGroupItem value="ocean-depth" label="Ocean Depth" />
  </RadioGroup>
);
export const Controlled = () => {
  const [value, setValue] = useState("vue");
  return (
    <div>
      <RadioGroup label="Framework" value={value} onValueChange={setValue}>
        <RadioGroupItem value="react" label="React" />
        <RadioGroupItem value="vue" label="Vue" />
        <RadioGroupItem value="react-native" label="React Native" />
      </RadioGroup>
      <p>Value: {value}</p>
    </div>
  );
};
