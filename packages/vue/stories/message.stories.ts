import { h } from "vue";
import { Bubble, Message } from "../src/index.js";
export default { title: "Components/Message", component: Message };
export const Statuses = () => h("div",
  { style: "display:flex;flex-direction:column;gap:16px" }, [
    h(Message, { author: "You", kind: "user", time: "10:41",
      dateTime: "2026-12-21T10:41:00+05:30", status: "read" },
      () => [h(Bubble, { variant: "user" }, () => ["Read by the agent"])]),
    h(Message, { author: "Steadyblocks agent", status: "streaming" },
      () => [h(Bubble, null, () => ["Generating a response"])]),
    h(Message, { author: "You", kind: "user", status: "failed" }, () => [
      h(Bubble, { variant: "user" }, () => ["This one failed"]),
      h("button", { type: "button" }, "Retry sending"),
    ]),
  ]);
