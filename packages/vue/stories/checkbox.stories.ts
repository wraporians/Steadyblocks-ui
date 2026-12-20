import { h, ref } from "vue";
import { Checkbox } from "../src/index.js";
export default { title: "Components/Checkbox", component: Checkbox };
export const Default = () => h(Checkbox, { label: "Email me product updates", description: "One email a month, no spam." });
export const Checked = () => h(Checkbox, { label: "Remember this device", modelValue: true });
export const Indeterminate = () => h(Checkbox, { label: "Select all components", indeterminate: true, description: "Some components are selected." });
export const WithError = () => h(Checkbox, { label: "I agree to the terms", required: true, error: "You must agree before continuing." });
export const Sizes = () =>
  h("div", { style: "display:grid;gap:4px" }, [
    h(Checkbox, { label: "Small", size: "sm", modelValue: true }),
    h(Checkbox, { label: "Medium", modelValue: true }),
    h(Checkbox, { label: "Large", size: "lg", modelValue: true }),
  ]);
export const Disabled = () =>
  h("div", { style: "display:grid;gap:4px" }, [
    h(Checkbox, { label: "Disabled unchecked", disabled: true }),
    h(Checkbox, { label: "Disabled checked", disabled: true, modelValue: true }),
  ]);
export const Controlled = () => {
  const checked = ref(false);
  return () =>
    h("div", null, [
      h(Checkbox, { label: "Controlled", modelValue: checked.value, "onUpdate:modelValue": (v: boolean) => (checked.value = v) }),
      h("p", null, `Checked: ${checked.value}`),
    ]);
};
