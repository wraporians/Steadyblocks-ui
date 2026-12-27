import { h, ref } from "vue";
import { Bubble, Message, MessageScroller } from "../src/index.js";
export default { title: "Components/MessageScroller", component: MessageScroller };
export const Conversation = () => {
  const messages = ref(Array.from({ length: 12 }, (_, i) => ({
    id: i, author: i % 2 ? "Steadyblocks agent" : "You",
    kind: (i % 2 ? "assistant" : "user") as "assistant" | "user",
    text: `Message ${i + 1}: scroll up, then use the Latest button.`,
  })));
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h(MessageScroller, { label: "Support conversation", maxHeight: 320 },
      () => messages.value.map((m) => h(Message,
        { key: m.id, author: m.author, kind: m.kind },
        () => [h(Bubble, { variant: m.kind }, () => [m.text])]))),
    h("button", { type: "button", onClick: () => {
      messages.value = [...messages.value, {
        id: messages.value.length, author: "Steadyblocks agent", kind: "assistant" as const,
        text: `Message ${messages.value.length + 1}: appended to the log.`,
      }];
    } }, "Append message"),
  ]);
};
