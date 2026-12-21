import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/index.js";
export default { title: "Components/Tabs", component: Tabs };
const list = (
  <TabsList label="Settings">
    <TabsTrigger value="general">General</TabsTrigger>
    <TabsTrigger value="billing">Billing</TabsTrigger>
    <TabsTrigger value="team" disabled>Team (disabled)</TabsTrigger>
  </TabsList>
);
const panels = (
  <>
    <TabsContent value="general">Workspace name, language and timezone.</TabsContent>
    <TabsContent value="billing">Plan, invoices and payment method.</TabsContent>
    <TabsContent value="team">Members and roles.</TabsContent>
  </>
);
export const Default = () => <Tabs defaultValue="general">{list}{panels}</Tabs>;
export const ManualActivation = () => (
  <Tabs defaultValue="general" activationMode="manual">{list}{panels}</Tabs>
);
export const Vertical = () => <Tabs defaultValue="billing" orientation="vertical">{list}{panels}</Tabs>;
export const Controlled = () => {
  const [value, setValue] = useState("billing");
  return (
    <div>
      <Tabs value={value} onValueChange={setValue}>{list}{panels}</Tabs>
      <p>Selected: {value}</p>
    </div>
  );
};
