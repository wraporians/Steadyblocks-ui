import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../src/index.js";
export default { title: "Components/Accordion", component: Accordion };
const items = (
  <>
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
  </>
);
export const Single = () => <div style={{ maxWidth: 560 }}><Accordion defaultValue="shipping">{items}</Accordion></div>;
export const Multiple = () => (
  <div style={{ maxWidth: 560 }}><Accordion type="multiple" defaultValue={["shipping", "returns"]}>{items}</Accordion></div>
);
export const NotCollapsible = () => (
  <div style={{ maxWidth: 560 }}><Accordion collapsible={false} defaultValue="shipping">{items}</Accordion></div>
);
export const Controlled = () => {
  const [value, setValue] = useState<string | string[] | undefined>("returns");
  return (
    <div style={{ maxWidth: 560 }}>
      <Accordion value={value} onValueChange={setValue}>{items}</Accordion>
      <p>Open: {String(value ?? "none")}</p>
    </div>
  );
};
