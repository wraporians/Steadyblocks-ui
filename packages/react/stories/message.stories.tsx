import { Bubble, Message } from "../src/index.js";
export default { title: "Components/Message", component: Message };
export const Statuses = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <Message author="You" kind="user" time="10:40" dateTime="2026-12-21T10:40:00+05:30" status="sending">
      <Bubble variant="user">Sending…</Bubble>
    </Message>
    <Message author="You" kind="user" time="10:41" dateTime="2026-12-21T10:41:00+05:30" status="read">
      <Bubble variant="user">Read by the agent</Bubble>
    </Message>
    <Message author="Steadyblocks agent" status="streaming">
      <Bubble>Generating a response</Bubble>
    </Message>
    <Message author="You" kind="user" status="failed">
      <Bubble variant="user">This one failed</Bubble>
      <button type="button">Retry sending</button>
    </Message>
  </div>
);
