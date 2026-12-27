import { h, ref } from "vue";
import { Field } from "../src/index.js";
export default { title: "Components/Field", component: Field };
export const Default = () => h(Field, { label: "Email", description: "Work email only.", required: true }, () => [
  h("input", { class: "sb-input sb-input--md", type: "email", autocomplete: "email" }),
]);
export const WithError = () => h(Field, { label: "Display name", error: "Enter a display name.", required: true }, () => [
  h("input", { class: "sb-input sb-input--md", type: "text", autocomplete: "name" }),
]);
export const Horizontal = () => h(Field, { label: "Workspace", description: "Shown in the sidebar.", orientation: "horizontal" }, () => [
  h("input", { class: "sb-input sb-input--md", type: "text", value: "Steadyblocks" }),
]);
export const Disabled = () => h(Field, { label: "Plan", description: "Managed by your admin.", disabled: true }, () => [
  h("input", { class: "sb-input sb-input--md", type: "text", value: "Comfort Sage" }),
]);
export const Controlled = () => {
  const value = ref("");
  return () => h("div", null, [
    h(Field, { label: "Coupon", description: "Optional." }, () => [
      h("input", {
        class: "sb-input sb-input--md", value: value.value,
        onInput: (e: Event) => { value.value = (e.target as HTMLInputElement).value; },
      }),
    ]),
    h("p", null, `Value: ${value.value || "(empty)"}`),
  ]);
};
