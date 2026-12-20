import { h, ref } from "vue";
import { RadioGroup, RadioGroupItem } from "../src/index.js";
export default { title: "Components/RadioGroup", component: RadioGroup };
export const Default = () =>
  h(RadioGroup, { label: "Theme", description: "Arrow keys move and select.", modelValue: "comfort-sage" }, () => [
    h(RadioGroupItem, { value: "comfort-sage", label: "Comfort Sage", description: "Soft green, easy on the eyes." }),
    h(RadioGroupItem, { value: "ocean-depth", label: "Ocean Depth" }),
    h(RadioGroupItem, { value: "espresso", label: "Espresso", disabled: true, description: "Coming back soon." }),
  ]);
export const Horizontal = () =>
  h(RadioGroup, { label: "Density", orientation: "horizontal", modelValue: "comfortable" }, () => [
    h(RadioGroupItem, { value: "compact", label: "Compact" }),
    h(RadioGroupItem, { value: "comfortable", label: "Comfortable" }),
    h(RadioGroupItem, { value: "spacious", label: "Spacious" }),
  ]);
export const WithError = () =>
  h(RadioGroup, { label: "Plan", required: true, error: "Choose a plan to continue." }, () => [
    h(RadioGroupItem, { value: "starter", label: "Starter" }),
    h(RadioGroupItem, { value: "team", label: "Team" }),
  ]);
export const Disabled = () =>
  h(RadioGroup, { label: "Theme", disabled: true, modelValue: "comfort-sage" }, () => [
    h(RadioGroupItem, { value: "comfort-sage", label: "Comfort Sage" }),
    h(RadioGroupItem, { value: "ocean-depth", label: "Ocean Depth" }),
  ]);
export const Controlled = () => {
  const value = ref("vue");
  return () =>
    h("div", null, [
      h(RadioGroup, { label: "Framework", modelValue: value.value, "onUpdate:modelValue": (v: string) => (value.value = v) }, () => [
        h(RadioGroupItem, { value: "react", label: "React" }),
        h(RadioGroupItem, { value: "vue", label: "Vue" }),
        h(RadioGroupItem, { value: "react-native", label: "React Native" }),
      ]),
      h("p", null, `Value: ${value.value}`),
    ]);
};
