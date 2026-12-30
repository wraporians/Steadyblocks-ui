import { defineComponent, h, ref } from "vue";
import { Sidebar } from "../src/index.js";
import type { SidebarGroup } from "@steadyblocks/core";
export default { title: "Components/Sidebar", component: Sidebar };
const groups: SidebarGroup[] = [
  { id: "main", label: "Main", items: [
    { id: "home", label: "Home", href: "#home", current: true, icon: "home" },
    { id: "inbox", label: "Inbox", href: "#inbox", badge: "3", icon: "inbox" },
    { id: "reports", label: "Reports", disabled: true, icon: "chart-bar" },
  ] },
  { id: "account", label: "Account", items: [
    { id: "settings", label: "Settings", icon: "settings" },
    { id: "billing", label: "Billing", href: "#billing", icon: "credit-card" },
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
      h("p", null, `Last selected: ${last.value} — use the « toggle to collapse to icons; full accessible names stay.`),
    ]);
  },
});
export const Collapsed = () => h(Sidebar,
  { label: "Primary", title: "Steadyblocks", groups, defaultCollapsed: true });
