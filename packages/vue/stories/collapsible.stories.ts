import { h, ref } from "vue";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../src/index.js";
export default { title: "Components/Collapsible", component: Collapsible };
const body = (label: string) => () => [
  h(CollapsibleTrigger, null, () => label),
  h(CollapsibleContent, null, () => "Cache TTL, retry policy and request timeout live here."),
];
export const Default = () => h("div", { style: "max-width:560px" }, [h(Collapsible, null, body("Show advanced options"))]);
export const Open = () => h("div", { style: "max-width:560px" }, [h(Collapsible, { defaultOpen: true }, body("Show advanced options"))]);
export const Disabled = () =>
  h("div", { style: "max-width:560px" }, [h(Collapsible, { disabled: true }, body("Advanced options (disabled)"))]);
export const Controlled = () => {
  const open = ref(false);
  return () =>
    h("div", { style: "max-width:560px" }, [
      h(Collapsible, { open: open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, body("Toggle details")),
      h("p", null, `Open: ${open.value}`),
    ]);
};
