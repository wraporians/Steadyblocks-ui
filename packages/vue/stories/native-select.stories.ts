import { h, ref } from "vue";
import { NativeSelect } from "../src/index.js";
const countries = [
  { value: "in", label: "India" },
  { value: "ae", label: "United Arab Emirates" },
  { value: "sg", label: "Singapore", disabled: true },
  { value: "us", label: "United States" },
];
export default { title: "Components/NativeSelect", component: NativeSelect };
export const Default = () => h(NativeSelect, { label: "Country", placeholder: "Choose a country", options: countries, required: true });
export const Selected = () => h(NativeSelect, { label: "Country", options: countries, defaultValue: "in", description: "Singapore is unavailable right now." });
export const WithError = () => h(NativeSelect, { label: "Country", placeholder: "Choose a country", options: countries, error: "Choose a country to continue.", required: true });
export const Sizes = () => h("div", { style: "display:grid;gap:12px" }, [
  h(NativeSelect, { label: "Small", size: "sm", options: countries, defaultValue: "in" }),
  h(NativeSelect, { label: "Medium", options: countries, defaultValue: "in" }),
  h(NativeSelect, { label: "Large", size: "lg", options: countries, defaultValue: "in" }),
]);
export const Disabled = () => h(NativeSelect, { label: "Country", options: countries, defaultValue: "in", disabled: true });
export const Controlled = () => {
  const value = ref("");
  return () => h("div", null, [
    h(NativeSelect, {
      label: "Country", placeholder: "Choose a country", options: countries, modelValue: value.value,
      "onUpdate:modelValue": (v: string) => { value.value = v; },
    }),
    h("p", null, `Selected: ${value.value || "(none)"}`),
  ]);
};
