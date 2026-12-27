import { useState } from "react";
import { Bubble, Message, MessageScroller } from "../src/index.js";
export default { title: "Components/MessageScroller", component: MessageScroller };
const seed = Array.from({ length: 12 }, (_, i) => ({
  id: i, author: i % 2 ? "Steadyblocks agent" : "You",
  kind: i % 2 ? "assistant" as const : "user" as const,
  text: `Message ${i + 1}: scroll up into history, then use the Latest button.`,
}));
export const Conversation = () => {
  const [messages, setMessages] = useState(seed);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <MessageScroller label="Support conversation" maxHeight={320}>
        {messages.map((m) => (
          <Message key={m.id} author={m.author} kind={m.kind}>
            <Bubble variant={m.kind}>{m.text}</Bubble>
          </Message>
        ))}
      </MessageScroller>
      <button type="button" onClick={() => setMessages([...messages, {
        id: messages.length, author: "Steadyblocks agent", kind: "assistant",
        text: `Message ${messages.length + 1}: appended to the log.`,
      }])}>Append message</button>
      <p>Appends announce via role=log and only auto-scroll while you are at the bottom.</p>
    </div>
  );
};
