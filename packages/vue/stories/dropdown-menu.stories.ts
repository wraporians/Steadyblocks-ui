import { h, ref } from "vue";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "../src/index.js";
export default { title: "Components/DropdownMenu", component: DropdownMenu };
export const Default = () => h(DropdownMenu, null, () => [
  h(DropdownMenuTrigger, null, () => ["Actions"]),
  h(DropdownMenuContent, null, () => [
    h(DropdownMenuLabel, null, () => ["Project"]),
    h(DropdownMenuItem, null, () => ["Rename"]),
    h(DropdownMenuItem, { disabled: true }, () => ["Archive (locked)"]),
    h(DropdownMenuSeparator),
    h(DropdownMenuItem, { variant: "destructive" }, () => ["Delete project"]),
  ]),
]);
export const Disabled = () => h(DropdownMenu, { disabled: true }, () => [
  h(DropdownMenuTrigger, null, () => ["Actions (disabled)"]),
  h(DropdownMenuContent, null, () => [h(DropdownMenuItem, null, () => ["Rename"])]),
]);
export const Controlled = () => {
  const open = ref(false);
  const last = ref("none");
  return () => h("div", null, [
    h(DropdownMenu, {
      open: open.value,
      "onUpdate:open": (value: boolean) => { open.value = value; },
    }, () => [
      h(DropdownMenuTrigger, null, () => ["Actions"]),
      h(DropdownMenuContent, null, () => [
        h(DropdownMenuItem, { onSelect: () => { last.value = "Rename"; } }, () => ["Rename"]),
        h(DropdownMenuItem, { onSelect: () => { last.value = "Duplicate"; } }, () => ["Duplicate"]),
      ]),
    ]),
    h("p", null, `Open: ${open.value} · Last action: ${last.value}`),
  ]);
};
