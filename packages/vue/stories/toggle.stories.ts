import { h, ref } from "vue";
import { Toggle } from "../src/index.js";
export default { title: "Components/Toggle", component: Toggle };
export const Default = () => h(Toggle, null, () => "Bold");
export const Pressed = () => h(Toggle, { defaultPressed: true }, () => "Bold");
export const Variants = () =>
  h("div", { style: "display:flex;gap:8px" }, [
    h(Toggle, { defaultPressed: true }, () => "Default"),
    h(Toggle, { variant: "outline", defaultPressed: true }, () => "Outline"),
    h(Toggle, { variant: "ghost", defaultPressed: true }, () => "Ghost"),
    h(Toggle, { variant: "outline" }, () => "Unpressed"),
  ]);
export const Sizes = () =>
  h("div", { style: "display:flex;gap:8px;align-items:center" }, [
    h(Toggle, { size: "sm", defaultPressed: true }, () => "Small"),
    h(Toggle, { defaultPressed: true }, () => "Medium"),
    h(Toggle, { size: "lg", defaultPressed: true }, () => "Large"),
  ]);
export const Disabled = () =>
  h("div", { style: "display:flex;gap:8px" }, [
    h(Toggle, { disabled: true }, () => "Disabled off"),
    h(Toggle, { disabled: true, defaultPressed: true }, () => "Disabled on"),
  ]);
export const Controlled = () => {
  const pressed = ref(true);
  return () =>
    h("div", null, [
      h(Toggle, { modelValue: pressed.value, "onUpdate:modelValue": (v: boolean) => (pressed.value = v) }, () => "Mute"),
      h("p", null, `Pressed: ${pressed.value}`),
    ]);
};
