import { h, ref } from "vue";
import { Button, ButtonGroup, ButtonGroupSeparator, Toggle } from "../src/index.js";
export default { title: "Components/ButtonGroup", component: ButtonGroup };
export const Default = () =>
  h(ButtonGroup, { label: "Document actions" }, () => [
    h(Button, { variant: "secondary" }, () => "Save"),
    h(Button, { variant: "secondary" }, () => "Share"),
    h(Button, { variant: "secondary" }, () => "Export"),
  ]);
export const Alignment = () => {
  const align = ref("left");
  return () =>
    h("div", null, [
      h(ButtonGroup, { label: "Text alignment" }, () =>
        ["left", "center", "right"].map((value) =>
          h(Toggle, {
            key: value, variant: "outline", modelValue: align.value === value,
            "onUpdate:modelValue": () => (align.value = value),
          }, () => value[0].toUpperCase() + value.slice(1)),
        ),
      ),
      h("p", null, `Alignment: ${align.value}`),
    ]);
};
export const Vertical = () =>
  h(ButtonGroup, { label: "View options", orientation: "vertical" }, () => [
    h(Button, { variant: "secondary" }, () => "List"),
    h(Button, { variant: "secondary" }, () => "Grid"),
    h(Button, { variant: "secondary", disabled: true }, () => "Map (disabled)"),
  ]);
export const WithSeparator = () =>
  h(ButtonGroup, { label: "History" }, () => [
    h(Button, { variant: "secondary" }, () => "Undo"),
    h(ButtonGroupSeparator),
    h(Button, { variant: "secondary" }, () => "Redo"),
  ]);
export const Sizes = () =>
  h("div", { style: "display:grid;gap:12px" }, [
    h(ButtonGroup, { label: "Small actions" }, () => [
      h(Button, { variant: "secondary", size: "sm" }, () => "One"),
      h(Button, { variant: "secondary", size: "sm" }, () => "Two"),
    ]),
    h(ButtonGroup, { label: "Large actions" }, () => [
      h(Button, { variant: "secondary", size: "lg" }, () => "One"),
      h(Button, { variant: "secondary", size: "lg" }, () => "Two"),
    ]),
  ]);
