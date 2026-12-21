import { h, ref } from "vue";
import { Slider } from "../src/index.js";
export default { title: "Components/Slider", component: Slider };
export const Default = () => h(Slider, { label: "Volume", unit: "%", defaultValue: 40, description: "Arrow keys adjust by 1, Home/End jump to the ends." });
export const Stepped = () => h(Slider, { label: "Brightness", unit: "%", min: 0, max: 100, step: 10, defaultValue: 70 });
export const Range = () => h(Slider, { label: "Temperature", unit: "°C", min: 16, max: 30, step: 0.5, defaultValue: 22.5 });
export const Sizes = () => h("div", { style: "display:grid;gap:16px" }, [
  h(Slider, { label: "Small", size: "sm", unit: "%", defaultValue: 30 }),
  h(Slider, { label: "Medium", unit: "%", defaultValue: 50 }),
  h(Slider, { label: "Large", size: "lg", unit: "%", defaultValue: 80 }),
]);
export const Disabled = () => h(Slider, { label: "Volume", unit: "%", defaultValue: 40, disabled: true });
export const WithError = () => h(Slider, { label: "Budget share", unit: "%", defaultValue: 90, error: "Keep this at 80% or below." });
export const Controlled = () => {
  const value = ref(40);
  return () => h("div", null, [
    h(Slider, {
      label: "Volume", modelValue: value.value, valueText: (v: number) => `${v} percent`,
      "onUpdate:modelValue": (v: number) => { value.value = v; },
    }),
    h("p", null, `Volume: ${value.value}%`),
  ]);
};
