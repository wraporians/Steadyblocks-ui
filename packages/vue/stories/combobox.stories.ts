import { defineComponent, h, ref } from "vue";
import { Combobox } from "../src/index.js";
export default { title: "Components/Combobox", component: Combobox };
const options = [
  { value: "react", label: "React", group: "Web", description: "UI library" },
  { value: "vue", label: "Vue", group: "Web", description: "Progressive framework" },
  { value: "svelte", label: "Svelte", group: "Web", disabled: true, description: "Adapter planned" },
  { value: "rn", label: "React Native", group: "Mobile", description: "Native apps" },
];
export const Controlled = () => defineComponent({
  setup() {
    const value = ref("");
    return () => h("div", null, [
      h(Combobox, {
        label: "Framework", options, modelValue: value.value,
        "onUpdate:modelValue": (next: string) => { value.value = next; },
        description: "Type to filter, arrows + Enter to choose.",
        emptyText: "No frameworks match",
      }),
      h("p", null, `Value: ${value.value || "(none)"}`),
    ]);
  },
});
export const WithError = () => h(Combobox,
  { label: "Framework", options, required: true, error: "Choose a framework." });
