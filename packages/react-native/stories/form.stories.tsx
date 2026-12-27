import { View } from "react-native";
import {
  Checkbox, Label, RadioGroup, RadioGroupItem, Switch, Textarea, SteadyblocksProvider,
} from "../src/index.js";

export default { title: "Components/Form" };
export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Label required>Feedback</Label>
      <Textarea label="Feedback" description="What worked, what did not?" rows={3} />
      <Checkbox label="Email me product updates" description="One email a month." defaultChecked />
      <Checkbox label="Select all components" indeterminate />
      <Switch label="Email notifications" defaultChecked />
      <RadioGroup label="Theme" defaultValue="comfort-sage">
        <RadioGroupItem value="comfort-sage" label="Comfort Sage" />
        <RadioGroupItem value="ocean-depth" label="Ocean Depth" />
        <RadioGroupItem value="espresso" label="Espresso" disabled />
      </RadioGroup>
    </View>
  </SteadyblocksProvider>
);
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Textarea label="Feedback" error="Tell us a little more." required />
      <Checkbox label="I agree to the terms" required error="You must agree before continuing." />
      <Checkbox label="Disabled checked" disabled defaultChecked />
      <Switch label="Disabled on" disabled defaultChecked />
      <RadioGroup label="Plan" error="Choose a plan to continue.">
        <RadioGroupItem value="starter" label="Starter" />
        <RadioGroupItem value="team" label="Team" />
      </RadioGroup>
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Textarea label="Notes" rows={2} />
      <Checkbox label="Remember this device" defaultChecked />
      <Switch label="Dark mode" defaultChecked />
      <RadioGroup label="Density" orientation="horizontal" defaultValue="comfortable">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="comfortable" label="Comfortable" />
      </RadioGroup>
    </View>
  </SteadyblocksProvider>
);
