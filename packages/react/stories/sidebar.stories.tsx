import { useState } from "react";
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
export const Expanded = () => {
  const [last, setLast] = useState("(none)");
  return (
    <div>
      <Sidebar label="Primary" title="Steadyblocks" groups={groups} defaultCollapsed={false}
        footer="Signed in as Alex" onSelect={(item) => setLast(item.label)} />
      <p>Last selected: {last} — use the « toggle to collapse to icons; full accessible names stay.</p>
    </div>
  );
};
export const Collapsed = () => (
  <Sidebar label="Primary" title="Steadyblocks" groups={groups} defaultCollapsed />
);
