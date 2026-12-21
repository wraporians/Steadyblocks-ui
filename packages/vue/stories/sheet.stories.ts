import { h, ref } from "vue";
import { Button, Sheet, SheetClose, SheetContent, SheetTrigger } from "../src/index.js";
export default { title: "Components/Sheet", component: Sheet };
export const Default = () =>
  h(Sheet, null, () => [
    h(SheetTrigger, null, () => "Open filters"),
    h(SheetContent, { title: "Filters", description: "Tab cycles inside; Escape or the overlay closes." }, {
      default: () => h("p", null, "Filter controls live here."),
      footer: () => h(SheetClose, null, () => "Apply filters"),
    }),
  ]);
export const Sides = () => {
  const side = ref<"top" | "bottom" | "left" | "right" | null>(null);
  return () => h("div", { style: "display:flex;gap:12px" }, [
    ...(["top", "bottom", "left", "right"] as const).map((s) =>
      h(Button, { variant: "secondary", onClick: () => (side.value = s) }, () => s)),
    h(Sheet, {
      open: side.value !== null,
      "onUpdate:open": (v: boolean) => { if (!v) side.value = null; },
      side: side.value ?? "right",
    }, () => [
      h(SheetContent, { title: `Sheet from the ${side.value ?? "right"}` }, {
        default: () => h("p", null, "Modal edge panel."),
        footer: () => h(SheetClose, null, () => "Close"),
      }),
    ]),
  ]);
};
export const Controlled = () => {
  const open = ref(false);
  return () => h("div", null, [
    h(Button, { onClick: () => (open.value = true) }, () => "Edit profile"),
    h(Sheet, { open: open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () => [
      h(SheetContent, { title: "Edit profile", description: "Controlled sheet, no trigger part." }, {
        default: () => h("p", null, "Form fields live here."),
        footer: () => h(SheetClose, null, () => "Cancel"),
      }),
    ]),
  ]);
};
