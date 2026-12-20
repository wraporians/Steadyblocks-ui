import { h, ref } from "vue";
import { Switch } from "../src/index.js";
export default { title: "Components/Switch", component: Switch };
export const Default = () => h(Switch, { label: "Email notifications", description: "Applies immediately." });
export const On = () => h(Switch, { label: "Dark mode", modelValue: true });
export const Sizes = () =>
  h("div", { style: "display:grid;gap:4px" }, [
    h(Switch, { label: "Small", size: "sm", modelValue: true }),
    h(Switch, { label: "Medium", modelValue: true }),
    h(Switch, { label: "Large", size: "lg", modelValue: true }),
  ]);
export const Disabled = () =>
  h("div", { style: "display:grid;gap:4px" }, [
    h(Switch, { label: "Disabled off", disabled: true }),
    h(Switch, { label: "Disabled on", disabled: true, modelValue: true }),
  ]);
export const Controlled = () => {
  const on = ref(true);
  return () =>
    h("div", null, [
      h(Switch, { label: "Controlled", modelValue: on.value, "onUpdate:modelValue": (v: boolean) => (on.value = v) }),
      h("p", null, `On: ${on.value}`),
    ]);
};
