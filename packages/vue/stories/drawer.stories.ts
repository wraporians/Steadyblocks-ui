import { h, ref } from "vue";
import { Button, Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "../src/index.js";
export default { title: "Components/Drawer", component: Drawer };
export const Default = () =>
  h(Drawer, null, () => [
    h(DrawerTrigger, null, () => "Actions"),
    h(DrawerContent, { title: "Actions", description: "The handle is visual only — no swipe-to-dismiss yet." }, {
      default: () => h("div", { style: "display:grid;gap:8px" }, [
        h(Button, { variant: "secondary" }, () => "Share"),
        h(Button, { variant: "danger" }, () => "Delete"),
      ]),
      footer: () => h(DrawerClose, null, () => "Cancel"),
    }),
  ]);
export const Sides = () => {
  const side = ref<"top" | "bottom" | "left" | "right" | null>(null);
  return () => h("div", { style: "display:flex;gap:12px" }, [
    ...(["bottom", "top", "left", "right"] as const).map((s) =>
      h(Button, { variant: "secondary", onClick: () => (side.value = s) }, () => s)),
    h(Drawer, {
      open: side.value !== null,
      "onUpdate:open": (v: boolean) => { if (!v) side.value = null; },
      side: side.value ?? "bottom",
    }, () => [
      h(DrawerContent, { title: `Drawer from the ${side.value ?? "bottom"}` }, {
        default: () => h("p", null, "Modal panel; Escape, overlay or close button dismisses."),
        footer: () => h(DrawerClose, null, () => "Close"),
      }),
    ]),
  ]);
};
