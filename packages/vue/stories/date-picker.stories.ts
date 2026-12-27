import { defineComponent, h, ref } from "vue";
import { DatePicker } from "../src/index.js";
export default { title: "Components/DatePicker", component: DatePicker };
export const Controlled = () => defineComponent({
  setup() {
    const value = ref("2026-12-21");
    return () => h("div", null, [
      h(DatePicker, {
        label: "Delivery date", modelValue: value.value,
        "onUpdate:modelValue": (next: string) => { value.value = next; },
        min: "2026-12-01", max: "2027-01-31", disabledDates: ["2026-12-25"],
        required: true, description: "Native input first; Calendar button opens the grid.",
      }),
      h("p", null, `Value: ${value.value || "(empty)"}`),
    ]);
  },
});
export const Invalid = () => h(DatePicker,
  { label: "Delivery date", defaultValue: "2026-11-30", min: "2026-12-01" });
