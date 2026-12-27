import { h } from "vue";
import { Input, Label } from "../src/index.js";
export default { title: "Components/Label", component: Label };
export const Default = () =>
  h("div", { style: "display:grid;gap:6px;max-width:360px" }, [
    h(Label, { for: "story-email" }, () => "Email"),
    h("input", { id: "story-email", class: "sb-input sb-input--md", type: "email", autocomplete: "email" }),
  ]);
export const Required = () => h(Label, { for: "story-name", required: true }, () => "Full name");
export const Disabled = () => h(Label, { for: "story-coupon", disabled: true }, () => "Coupon (disabled)");
export const WithInput = () => h(Input, { label: "Email", type: "email", autocomplete: "email", required: true, description: "Work email only." });
