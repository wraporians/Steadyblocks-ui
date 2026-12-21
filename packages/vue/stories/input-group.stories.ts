import { h, ref } from "vue";
import { InputGroup } from "../src/index.js";
export default { title: "Components/InputGroup", component: InputGroup };
export const Default = () => h(InputGroup, { label: "Price", prefix: "$", prefixLabel: "US dollars", suffix: "USD", inputmode: "decimal", placeholder: "0.00" });
export const Search = () => h(InputGroup, { label: "Search components", prefix: "⌕", type: "search", placeholder: "Button, slider…" });
export const WithError = () => h(InputGroup, { label: "Weight", suffix: "kg", suffixLabel: "kilograms", error: "Enter a weight above zero.", required: true, modelValue: "0", inputmode: "decimal" });
export const Sizes = () => h("div", { style: "display:grid;gap:12px" }, [
  h(InputGroup, { label: "Small", size: "sm", prefix: "@" }),
  h(InputGroup, { label: "Medium", prefix: "@" }),
  h(InputGroup, { label: "Large", size: "lg", prefix: "@" }),
]);
export const Disabled = () => h(InputGroup, { label: "Coupon", prefix: "%", disabled: true, modelValue: "WELCOME" });
export const Controlled = () => {
  const value = ref("42");
  return () => h("div", null, [
    h(InputGroup, {
      label: "Amount", prefix: "$", prefixLabel: "US dollars", modelValue: value.value, inputmode: "decimal",
      "onUpdate:modelValue": (v: string) => { value.value = v; },
    }),
    h("p", null, `Amount: ${value.value}`),
  ]);
};
