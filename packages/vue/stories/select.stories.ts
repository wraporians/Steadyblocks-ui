import { h, ref } from "vue";
import { Select } from "../src/index.js";
const countries = [
  { value: "in", label: "India", group: "Asia" },
  { value: "sg", label: "Singapore", group: "Asia", disabled: true },
  { value: "us", label: "United States", group: "Americas" },
];
export default { title: "Components/Select", component: Select };
export const Default = () => h(Select, {
  label: "Country", placeholder: "Choose a country", options: countries,
  description: "Grouped options; Singapore is unavailable.",
});
export const Sizes = () => h("div", { style: "display:grid;gap:16px" }, [
  h(Select, { label: "Small", size: "sm", options: countries, defaultValue: "in" }),
  h(Select, { label: "Medium", options: countries, defaultValue: "in" }),
  h(Select, { label: "Large", size: "lg", options: countries, defaultValue: "in" }),
]);
export const WithError = () => h(Select, {
  label: "Country", placeholder: "Choose a country", options: countries,
  required: true, error: "Choose a country to continue.",
});
export const Disabled = () => h(Select, {
  label: "Country", options: countries, defaultValue: "in", disabled: true,
});
export const Controlled = () => {
  const value = ref("in");
  return () => h("div", null, [
    h(Select, {
      label: "Country", options: countries, modelValue: value.value,
      "onUpdate:modelValue": (next: string) => { value.value = next; },
    }),
    h("p", null, `Selected: ${value.value}`),
  ]);
};
