import { h } from "vue";
import { Bubble, Message } from "../src/index.js";
export default { title: "Components/Bubble", component: Bubble };
export const Variants = () => h("div",
  { style: "display:flex;flex-direction:column;gap:8px" }, [
    h(Bubble, { variant: "user" }, () => ["Own message aligns end"]),
    h(Bubble, { variant: "assistant" }, () => ["Assistant aligns start"]),
    h(Bubble, { variant: "system" }, () => ["System notice"]),
    h(Bubble, { variant: "tool" }, () => ["Tool output summary"]),
  ]);
export const Grouped = () => h("div",
  { style: "display:flex;flex-direction:column;gap:4px" }, [
    h(Message, { author: "You", kind: "user", status: "read" },
      () => [h(Bubble, { variant: "user", position: "first" }, () => ["First"])]),
    h(Message, { author: "You", kind: "user", time: "10:42",
      dateTime: "2026-12-21T10:42:00+05:30" },
      () => [h(Bubble, { variant: "user", position: "last" }, () => ["Last"])]),
  ]);
