import { h, ref } from "vue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/index.js";
export default { title: "Components/Tabs", component: Tabs };
const children = () => [
  h(TabsList, { label: "Settings" }, () => [
    h(TabsTrigger, { value: "general" }, () => "General"),
    h(TabsTrigger, { value: "billing" }, () => "Billing"),
    h(TabsTrigger, { value: "team", disabled: true }, () => "Team (disabled)"),
  ]),
  h(TabsContent, { value: "general" }, () => "Workspace name, language and timezone."),
  h(TabsContent, { value: "billing" }, () => "Plan, invoices and payment method."),
  h(TabsContent, { value: "team" }, () => "Members and roles."),
];
export const Default = () => h(Tabs, { defaultValue: "general" }, children);
export const ManualActivation = () => h(Tabs, { defaultValue: "general", activationMode: "manual" }, children);
export const Vertical = () => h(Tabs, { defaultValue: "billing", orientation: "vertical" }, children);
export const Controlled = () => {
  const value = ref("billing");
  return () =>
    h("div", null, [
      h(Tabs, { modelValue: value.value, "onUpdate:modelValue": (v: string) => (value.value = v) }, children),
      h("p", null, `Selected: ${value.value}`),
    ]);
};
