import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../src/index.js";
export default { title: "Components/Collapsible", component: Collapsible };
export const Default = () => (
  <div style={{ maxWidth: 560 }}>
    <Collapsible>
      <CollapsibleTrigger>Show advanced options</CollapsibleTrigger>
      <CollapsibleContent>Cache TTL, retry policy and request timeout live here.</CollapsibleContent>
    </Collapsible>
  </div>
);
export const Open = () => (
  <div style={{ maxWidth: 560 }}>
    <Collapsible defaultOpen>
      <CollapsibleTrigger>Show advanced options</CollapsibleTrigger>
      <CollapsibleContent>Cache TTL, retry policy and request timeout live here.</CollapsibleContent>
    </Collapsible>
  </div>
);
export const Disabled = () => (
  <div style={{ maxWidth: 560 }}>
    <Collapsible disabled>
      <CollapsibleTrigger>Advanced options (disabled)</CollapsibleTrigger>
      <CollapsibleContent>Unavailable on your plan.</CollapsibleContent>
    </Collapsible>
  </div>
);
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ maxWidth: 560 }}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Toggle details</CollapsibleTrigger>
        <CollapsibleContent>Controlled from React state.</CollapsibleContent>
      </Collapsible>
      <p>Open: {String(open)}</p>
    </div>
  );
};
