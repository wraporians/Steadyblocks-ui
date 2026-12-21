import { h, ref } from "vue";
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel,
  ContextMenuSeparator, ContextMenuTrigger,
} from "../src/index.js";
export default { title: "Components/ContextMenu", component: ContextMenu };
export const Default = () => {
  const last = ref("none");
  const pick = (name: string) => () => { last.value = name; };
  return () => h("div", null, [
    h(ContextMenu, { label: "Project actions" }, () => [
      h(ContextMenuTrigger, null, () => ["Right-click, long-press, or Shift+F10 here"]),
      h(ContextMenuContent, null, () => [
        h(ContextMenuLabel, null, () => ["Project"]),
        h(ContextMenuItem, { onSelect: pick("Rename") }, () => ["Rename"]),
        h(ContextMenuItem, { disabled: true }, () => ["Archive (locked)"]),
        h(ContextMenuSeparator),
        h(ContextMenuItem, { variant: "destructive", onSelect: pick("Delete") },
          () => ["Delete project"]),
      ]),
    ]),
    h("p", null, `Last action: ${last.value}`),
  ]);
};
export const Controlled = () => {
  const open = ref(false);
  return () => h("div", null, [
    h(ContextMenu, {
      label: "File actions", open: open.value,
      "onUpdate:open": (value: boolean) => { open.value = value; },
    }, () => [
      h(ContextMenuTrigger, null, () => ["File row — right-click for actions"]),
      h(ContextMenuContent, null, () => [
        h(ContextMenuItem, null, () => ["Open"]),
        h(ContextMenuItem, null, () => ["Download"]),
      ]),
    ]),
    h("p", null, `Open: ${open.value}`),
  ]);
};
export const Disabled = () => h(ContextMenu, { label: "Project actions", disabled: true }, () => [
  h(ContextMenuTrigger, null, () => ["Context menu disabled"]),
  h(ContextMenuContent, null, () => [h(ContextMenuItem, null, () => ["Rename"])]),
]);
