# MessageScroller

Conversation log viewport: `role="log"` (implicit polite live region) so appended messages announce, keyboard-scrollable history, auto-scroll only while at the bottom, and a labelled scroll-to-latest button when the reader has scrolled up. States: default, at-bottom, scrolled-up, focus-visible.

```tsx
import { Bubble, Message, MessageScroller } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/agent-chat.css"; // web only

<MessageScroller label="Support conversation" maxHeight={320}>
  {messages.map((m) => (
    <Message key={m.id} author={m.author} kind={m.kind}>
      <Bubble variant={m.kind}>{m.text}</Bubble>
    </Message>
  ))}
</MessageScroller>
```

- `label` names the conversation (default "Conversation"); set `maxHeight` so the log scrolls instead of growing the page. Children are `Message` articles in chronological order — append new messages at the end so the log announces them; do not add `aria-atomic` (the whole history would re-announce).
- The viewport is `tabIndex={0}`: ArrowUp/ArrowDown, PageUp/PageDown, Home/End scroll natively. New messages never steal focus and never yank a reader who scrolled up: auto-scroll (`autoScroll`, default on) only follows while already at the bottom (core `messageScrollerIsAtBottom`, 48px threshold).
- When scrolled up, a real button labelled "Scroll to latest message" (`scrollButtonLabel` overrides) appears; Enter/Space jumps to the newest message and it disappears at the bottom. Keep it (`showScrollButton`) — it is the keyboard/touch way back from history.
- Streaming tokens update inside the last Message; do not append a new log entry per token or screen readers will chatter. Controlled scroll position is deliberately not exposed — the at-bottom rule is the contract.
- React Native: ScrollView with `accessibilityLiveRegion="polite"`, the same at-bottom rule from `onScroll` metrics, and a ≥44dp scroll-to-latest Pressable. No CSS; token colours via the provider.
- Semantic tokens only (`--sb-surface`, `--sb-border`, `--sb-accent`, `--sb-on-accent`, `--sb-focus`); reduced motion (no smooth scroll) and forced colours respected.
