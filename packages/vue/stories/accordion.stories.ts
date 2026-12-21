import { h, ref } from "vue";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../src/index.js";
export default { title: "Components/Accordion", component: Accordion };
const items = () => [
  h(AccordionItem, { value: "shipping" }, () => [
    h(AccordionTrigger, null, () => "Shipping"),
    h(AccordionContent, null, () => "Orders ship within 2 business days."),
  ]),
  h(AccordionItem, { value: "returns" }, () => [
    h(AccordionTrigger, null, () => "Returns"),
    h(AccordionContent, null, () => "Free returns within 30 days."),
  ]),
  h(AccordionItem, { value: "warranty", disabled: true }, () => [
    h(AccordionTrigger, null, () => "Warranty (disabled)"),
    h(AccordionContent, null, () => "Covered for 2 years."),
  ]),
];
export const Single = () => h("div", { style: "max-width:560px" }, [h(Accordion, { defaultValue: "shipping" }, items)]);
export const Multiple = () =>
  h("div", { style: "max-width:560px" }, [h(Accordion, { type: "multiple", defaultValue: ["shipping", "returns"] }, items)]);
export const NotCollapsible = () =>
  h("div", { style: "max-width:560px" }, [h(Accordion, { collapsible: false, defaultValue: "shipping" }, items)]);
export const Controlled = () => {
  const value = ref<string | string[] | undefined>("returns");
  return () =>
    h("div", { style: "max-width:560px" }, [
      h(Accordion, { modelValue: value.value, "onUpdate:modelValue": (v: string | string[] | undefined) => (value.value = v) }, items),
      h("p", null, `Open: ${value.value ?? "none"}`),
    ]);
};
