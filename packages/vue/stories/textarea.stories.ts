import { h, ref } from "vue";
import { Textarea } from "../src/index.js";
export default { title: "Components/Textarea", component: Textarea };
export const Default = () => h(Textarea, { label: "Feedback", description: "What worked, what did not?", rows: 4 });
export const WithError = () => h(Textarea, { label: "Feedback", modelValue: "Too short", error: "Tell us a little more (20+ characters).", required: true });
export const Sizes = () =>
  h("div", { style: "display:grid;gap:16px;max-width:420px" }, [
    h(Textarea, { label: "Small", size: "sm", rows: 2 }),
    h(Textarea, { label: "Medium", rows: 3 }),
    h(Textarea, { label: "Large", size: "lg", rows: 4 }),
  ]);
export const Disabled = () => h(Textarea, { label: "Feedback", disabled: true, modelValue: "Submissions closed." });
export const Controlled = () => {
  const value = ref("");
  return () =>
    h("div", null, [
      h(Textarea, { label: "Notes", modelValue: value.value, "onUpdate:modelValue": (v: string) => (value.value = v) }),
      h("p", null, `Characters: ${value.value.length}`),
    ]);
};
