import { h, ref } from "vue";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, NavigationMenuTrigger,
} from "../src/index.js";
export default { title: "Components/NavigationMenu", component: NavigationMenu };
export const Default = () => h("div", { style: "min-height:220px" }, [
  h(NavigationMenu, { label: "Main" }, () => [
    h(NavigationMenuList, null, () => [
      h(NavigationMenuItem, { value: "products" }, () => [
        h(NavigationMenuTrigger, null, () => ["Products"]),
        h(NavigationMenuContent, null, () => [
          h("ul", null, [
            h("li", null, [h(NavigationMenuLink, { href: "#steadyblocks", active: true },
              () => ["Steadyblocks (current)"])]),
            h("li", null, [h(NavigationMenuLink, { href: "#orbit" }, () => ["Orbit Forge"])]),
          ]),
        ]),
      ]),
      h(NavigationMenuItem, null, () => [
        h(NavigationMenuLink, { href: "#docs" }, () => ["Docs"]),
      ]),
    ]),
  ]),
  h("p", null, "Links stay links; Escape closes a panel."),
]);
export const Vertical = () => h(NavigationMenu, { label: "Sidebar", orientation: "vertical" }, () => [
  h(NavigationMenuList, null, () => [
    h(NavigationMenuItem, { value: "products" }, () => [
      h(NavigationMenuTrigger, null, () => ["Products"]),
      h(NavigationMenuContent, null, () => [
        h(NavigationMenuLink, { href: "#steadyblocks", active: true }, () => ["Steadyblocks"]),
      ]),
    ]),
    h(NavigationMenuItem, null, () => [
      h(NavigationMenuLink, { href: "#docs" }, () => ["Docs"]),
    ]),
  ]),
]);
export const Controlled = () => {
  const open = ref<string | null>("products");
  return () => h("div", { style: "min-height:200px" }, [
    h(NavigationMenu, {
      label: "Main", modelValue: open.value,
      "onUpdate:modelValue": (value: string | null) => { open.value = value; },
    }, () => [
      h(NavigationMenuList, null, () => [
        h(NavigationMenuItem, { value: "products" }, () => [
          h(NavigationMenuTrigger, null, () => ["Products"]),
          h(NavigationMenuContent, null, () => [
            h(NavigationMenuLink, { href: "#steadyblocks" }, () => ["Steadyblocks"]),
          ]),
        ]),
      ]),
    ]),
    h("p", null, `Open panel: ${open.value ?? "none"}`),
  ]);
};
