import { h, ref } from "vue";
import { Input } from "../src/index.js";
export default { title: "Components/Input", component: Input };
export const Default = () => h(Input, { label: "Email", type: "email", autocomplete: "email", placeholder: "you@example.com" });
export const WithDescription = () => h(Input, { label: "Username", description: "Lowercase letters and numbers only." });
export const WithError = () => h(Input, { label: "Email", type: "email", modelValue: "not-an-email", error: "Enter a valid email address." });
export const Required = () => h(Input, { label: "Full name", required: true, autocomplete: "name" });
export const Sizes = () =>
  h("div", { style: "display:grid;gap:16px;max-width:360px" }, [
    h(Input, { label: "Small", size: "sm" }),
    h(Input, { label: "Medium" }),
    h(Input, { label: "Large", size: "lg" }),
  ]);
export const Disabled = () => h(Input, { label: "Email", disabled: true, modelValue: "you@example.com" });
export const Controlled = () => {
  const value = ref("");
  return () =>
    h("div", null, [
      h(Input, { label: "Name", modelValue: value.value, "onUpdate:modelValue": (v: string) => (value.value = v) }),
      h("p", null, `Value: ${value.value}`),
    ]);
};
