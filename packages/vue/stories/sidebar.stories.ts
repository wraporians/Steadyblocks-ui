import { defineComponent, h, ref } from "vue";
import { Sidebar } from "../src/index.js";
export default { title: "Components/Sidebar", component: Sidebar };
const groups = [
  { id: "main", label: "Main", items: [
    { id: "home", label: "Home", href: "#home", current: true },
    { id: "inbox", label: "Inbox", href: "#inbox", badge: "3" },
    { id: "reports", label: "Reports", disabled: true },
  ] },
  { id: "account", label: "Account", items: [
    { id: "settings", label: "Settings" },
    { id: "billing", label: "Billing", href: "#billing" },
  ] },
];
export const Expanded = () => defineComponent({
  setup() {
    const last = ref("(none)");
    return () => h("div", null, [
      h(Sidebar, {
        label: "Primary", title: "Steadyblocks", groups, defaultCollapsed: false,
        onSelect: (item: { label: string }) => { last.value = item.label; },
      }, { footer: () => "Signed in as Alex" }),
      h("p", null, `Last selected: ${last.value} — use the « toggle to collapse to initials; full accessible names stay.`),
    ]);
  },
});
export const Collapsed = () => h(Sidebar,
  { label: "Primary", title: "Steadyblocks", groups, defaultCollapsed: true });
