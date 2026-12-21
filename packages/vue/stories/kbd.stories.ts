import { h } from "vue";
import { Kbd, KbdGroup, Typography } from "../src/index.js";
export default { title: "Components/Kbd", component: Kbd };
export const Default = () => h(Typography, null, () => ["Press ", h(Kbd, null, () => "Esc"), " to close the dialog."]);
export const Shortcut = () =>
  h(Typography, null, () => [
    "Open the command palette with ",
    h(KbdGroup, null, () => [h(Kbd, { "aria-label": "Command" }, () => "⌘"), h("span", { "aria-hidden": "true" }, "+"), h(Kbd, null, () => "K")]),
    " or ",
    h(KbdGroup, null, () => [h(Kbd, null, () => "Ctrl"), h("span", { "aria-hidden": "true" }, "+"), h(Kbd, null, () => "K")]),
    ".",
  ]);
export const Sizes = () =>
  h("div", { style: "display:flex;gap:12px;align-items:center" }, [
    h(Kbd, { size: "sm" }, () => "Small"),
    h(Kbd, null, () => "Medium"),
    h(Kbd, { size: "lg" }, () => "Large"),
  ]);
export const Keys = () =>
  h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" },
    ["Enter", "Tab", "Shift", "Alt", "Space", "↑", "↓", "←", "→"].map((key) => h(Kbd, { key }, () => key)));
