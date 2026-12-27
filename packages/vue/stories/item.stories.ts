import { h, ref } from "vue";
import { Item, ItemGroup } from "../src/index.js";
export default { title: "Components/Item", component: Item };
export const ProjectList = () => {
  const selected = ref("steadyblocks");
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h(ItemGroup, { label: "Projects" }, () => [
      h(Item, {
        variant: "outline", title: "Steadyblocks",
        description: "Agent-ready components", meta: "Updated today",
        href: "#steadyblocks", selected: selected.value === "steadyblocks",
      }, {
        media: () => ["W"],
        actions: () => [h("button", {
          type: "button", onClick: () => { selected.value = "steadyblocks"; },
        }, "Select")],
      }),
      h(Item, {
        variant: "outline", title: "Orbit Forge", description: "Idle merge tycoon",
        interactive: true, selected: selected.value === "orbit",
        onClick: () => { selected.value = "orbit"; },
      }, { media: () => ["O"] }),
      h(Item, {
        variant: "muted", title: "Archived import",
        description: "Read-only static row — no Tab stop", disabled: true,
      }),
    ]),
    h("p", null, `Selected: ${selected.value}`),
  ]);
};
export const Sizes = () => h(ItemGroup, { label: "Sizes" }, () => [
  h(Item, { size: "sm", title: "Small row", href: "#sm" }),
  h(Item, { size: "md", title: "Medium row", href: "#md" }),
  h(Item, { size: "lg", title: "Large row", href: "#lg" }),
]);
