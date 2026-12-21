import { defineComponent, h, ref } from "vue";
import { Calendar } from "../src/index.js";
export default { title: "Components/Calendar", component: Calendar };
export const Controlled = () => defineComponent({
  setup() {
    const value = ref("2026-12-21");
    return () => h("div", null, [
      h(Calendar, {
        label: "Choose a delivery date", modelValue: value.value,
        "onUpdate:modelValue": (next: string) => { value.value = next; },
        min: "2026-12-01", max: "2027-01-31",
        disabledDates: ["2026-12-25", "2027-01-01"],
      }),
      h("p", null, `Value: ${value.value} — arrows move, Enter selects.`),
    ]);
  },
});
export const SundayStart = () => h(Calendar,
  { label: "Choose a date", defaultMonth: "2026-12", weekStartsOn: 0 });
