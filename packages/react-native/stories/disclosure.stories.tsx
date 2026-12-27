import { View } from "react-native";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert,
  Collapsible, CollapsibleContent, CollapsibleTrigger, Tabs, TabsContent,
  TabsList, TabsTrigger, Toggle, SteadyblocksProvider,
} from "../src/index.js";

export default { title: "Components/Disclosure" };
export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Alert variant="danger" title="Payment failed" description="Your card was declined." />
      <Alert variant="success" title="Saved" description="Your changes are live." />
      <Accordion defaultValue="shipping">
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Orders ship within 2 business days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent>Free returns within 30 days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="warranty" disabled>
          <AccordionTrigger>Warranty (disabled)</AccordionTrigger>
          <AccordionContent>Covered for 2 years.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Collapsible>
        <CollapsibleTrigger>Show advanced options</CollapsibleTrigger>
        <CollapsibleContent>Cache TTL and retry policy live here.</CollapsibleContent>
      </Collapsible>
      <Tabs defaultValue="general">
        <TabsList label="Settings">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="team" disabled>Team</TabsTrigger>
        </TabsList>
        <TabsContent value="general">Workspace name and timezone.</TabsContent>
        <TabsContent value="billing">Plan and invoices.</TabsContent>
        <TabsContent value="team">Members and roles.</TabsContent>
      </Tabs>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Toggle defaultPressed>Bold</Toggle>
        <Toggle variant="outline">Italic</Toggle>
        <Toggle variant="ghost" disabled>Mute</Toggle>
      </View>
    </View>
  </SteadyblocksProvider>
);
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Alert variant="info" title="Heads up" description="Your trial ends in 3 days." />
      <Alert variant="warning" title="Storage almost full" description="You have used 92% of your storage." />
      <Accordion type="multiple" defaultValue={["shipping", "returns"]}>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Orders ship within 2 business days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent>Free returns within 30 days.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
        <CollapsibleContent>Open by default.</CollapsibleContent>
      </Collapsible>
      <Tabs defaultValue="billing" orientation="vertical">
        <TabsList label="Settings">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="general">Workspace name and timezone.</TabsContent>
        <TabsContent value="billing">Plan and invoices.</TabsContent>
      </Tabs>
      <Toggle size="lg" defaultPressed>Large pressed</Toggle>
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Alert variant="warning" title="Storage almost full" description="You have used 92% of your storage." />
      <Accordion defaultValue="shipping">
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Orders ship within 2 business days.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Toggle variant="outline" defaultPressed>Bold</Toggle>
    </View>
  </SteadyblocksProvider>
);
