import { h, ref } from "vue";
import {
  Menubar, MenubarContent, MenubarItem, MenubarLabel, MenubarMenu,
  MenubarSeparator, MenubarTrigger,
} from "../src/index.js";
export default { title: "Components/Menubar", component: Menubar };
export const Default = () => {
  const last = ref("none");
  const pick = (name: string) => () => { last.value = name; };
  return () => h("div", null, [
    h(Menubar, { label: "Project commands" }, () => [
      h(MenubarMenu, { value: "file" }, () => [
        h(MenubarTrigger, null, () => ["File"]),
        h(MenubarContent, null, () => [
          h(MenubarItem, { onSelect: pick("New") }, () => ["New"]),
          h(MenubarSeparator),
          h(MenubarItem, { variant: "destructive", onSelect: pick("Delete") },
            () => ["Delete project"]),
        ]),
      ]),
      h(MenubarMenu, { value: "edit" }, () => [
        h(MenubarTrigger, null, () => ["Edit"]),
        h(MenubarContent, null, () => [
          h(MenubarLabel, null, () => ["History"]),
          h(MenubarItem, { onSelect: pick("Undo") }, () => ["Undo"]),
          h(MenubarItem, { disabled: true }, () => ["Redo (nothing to redo)"]),
        ]),
      ]),
      h(MenubarMenu, { value: "view" }, () => [
        h(MenubarTrigger, null, () => ["View"]),
        h(MenubarContent, null, () => [
          h(MenubarItem, { onSelect: pick("Zoom in") }, () => ["Zoom in"]),
        ]),
      ]),
    ]),
    h("p", null, `Last command: ${last.value} · ArrowLeft/Right between menus.`),
  ]);
};
export const Sizes = () => h("div", { style: "display:grid;gap:12px" },
  (["sm", "md", "lg"] as const).map((size) =>
    h(Menubar, { label: `Commands ${size}`, size }, () => [
      h(MenubarMenu, { value: "file" }, () => [
        h(MenubarTrigger, null, () => ["File"]),
        h(MenubarContent, null, () => [h(MenubarItem, null, () => ["New"])]),
      ]),
    ])));
