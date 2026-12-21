import { h, ref } from "vue";
import { ToggleGroup, ToggleGroupItem } from "../src/index.js";
export default { title: "Components/ToggleGroup", component: ToggleGroup };
export const Single = () => {
  const align = ref("center");
  return () => h("div", null, [
    h(ToggleGroup, {
      label: "Text alignment", modelValue: align.value,
      "onUpdate:modelValue": (value: string) => { align.value = value; },
    }, () => [
      h(ToggleGroupItem, { value: "left" }, () => ["Left"]),
      h(ToggleGroupItem, { value: "center" }, () => ["Center"]),
      h(ToggleGroupItem, { value: "right" }, () => ["Right"]),
      h(ToggleGroupItem, { value: "justify", disabled: true }, () => ["Justify (locked)"]),
    ]),
    h("p", null, `Alignment: ${align.value || "none"}`),
  ]);
};
export const Multiple = () => {
  const format = ref<string[]>(["bold"]);
  return () => h("div", null, [
    h(ToggleGroup, {
      label: "Formatting", type: "multiple", modelValue: format.value,
      "onUpdate:modelValue": (value: string[]) => { format.value = value; },
    }, () => [
      h(ToggleGroupItem, { value: "bold" }, () => ["Bold"]),
      h(ToggleGroupItem, { value: "italic" }, () => ["Italic"]),
      h(ToggleGroupItem, { value: "underline" }, () => ["Underline"]),
    ]),
    h("p", null, `Pressed: ${format.value.join(", ") || "none"}`),
  ]);
};
export const VariantsAndSizes = () => h("div", { style: "display:grid;gap:12px" }, [
  h(ToggleGroup, { label: "Density", variant: "outline", size: "sm", defaultValue: "compact" }, () => [
    h(ToggleGroupItem, { value: "compact" }, () => ["Compact"]),
    h(ToggleGroupItem, { value: "roomy" }, () => ["Roomy"]),
  ]),
  h(ToggleGroup, { label: "Direction", orientation: "vertical", defaultValue: "up" }, () => [
    h(ToggleGroupItem, { value: "up" }, () => ["Up"]),
    h(ToggleGroupItem, { value: "down" }, () => ["Down"]),
  ]),
]);
export const Disabled = () => h(ToggleGroup,
  { label: "Alignment (disabled)", disabled: true, defaultValue: "left" }, () => [
    h(ToggleGroupItem, { value: "left" }, () => ["Left"]),
    h(ToggleGroupItem, { value: "right" }, () => ["Right"]),
  ]);
