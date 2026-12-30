import { useState } from "react";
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
export const Expanded = () => {
  const [last, setLast] = useState("(none)");
  return (
    <div>
      <Sidebar label="Primary" title="Steadyblocks" groups={groups} defaultCollapsed={false}
        footer="Signed in as Alex" onSelect={(item) => setLast(item.label)} />
      <p>Last selected: {last} — use the « toggle to collapse to initials; full accessible names stay.</p>
    </div>
  );
};
export const Collapsed = () => (
  <Sidebar label="Primary" title="Steadyblocks" groups={groups} defaultCollapsed />
);
