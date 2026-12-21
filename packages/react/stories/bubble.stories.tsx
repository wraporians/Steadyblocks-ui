import { Bubble, Message } from "../src/index.js";
export default { title: "Components/Bubble", component: Bubble };
export const Variants = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <Bubble variant="user">Own message aligns end</Bubble>
    <Bubble variant="assistant">Assistant aligns start</Bubble>
    <Bubble variant="system">System notice</Bubble>
    <Bubble variant="tool">Tool output summary</Bubble>
  </div>
);
export const Grouped = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <Message author="You" kind="user" status="read">
      <Bubble variant="user" position="first">First of three</Bubble>
    </Message>
    <Message author="You" kind="user">
      <Bubble variant="user" position="middle">Middle keeps tight corners</Bubble>
    </Message>
    <Message author="You" kind="user" time="10:42" dateTime="2026-12-21T10:42:00+05:30">
      <Bubble variant="user" position="last">Last carries the tail</Bubble>
    </Message>
  </div>
);
