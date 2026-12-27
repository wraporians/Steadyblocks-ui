# Message

One chat/agent message: an `article` whose accessible name carries author, time and status, composing Bubble, AttachmentList and Trace children. Kinds: `user`, `assistant` (default), `system`, `tool`. Statuses: `sending`, `sent`, `delivered`, `read`, `failed`, `streaming`.

```tsx
import { Bubble, Message } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/agent-chat.css"; // web only

<Message author="You" kind="user" time="10:42"
  dateTime="2026-12-21T10:42:00+05:30" status="read">
  <Bubble variant="user">Ship it</Bubble>
</Message>
<Message author="Steadyblocks agent" status="streaming">
  <Bubble>Working on it</Bubble>
</Message>
```

- `author` is required (person, agent or system name in text) — sender identity is never alignment/colour alone. The header shows author, a `<time dateTime>` when `time` + `dateTime` (ISO) are passed, and status as words (`Read`, `Failed to send`, `Generating response`).
- `failed` status text is `role="alert"` and needs a labelled retry button next to it; `sending`/`streaming` set `aria-busy` on the article with polite status text. Status is controlled by the consumer (no internal state to sync).
- Grouped consecutive messages may repeat the header visually only via Bubble `position`; the article name keeps the author for screen readers. One Message per message, even when bubbles group.
- Message itself is not focusable; actions (retry, copy, react) are real buttons after the content in Tab order, reachable without hover.
- React Native: View with the same accessible label and busy state; time/status are Text (failed/streaming announce via live region); retry is a ≥44dp Pressable. `dateTime` is web parity.
- Semantic tokens only (`--sb-text`, `--sb-muted`, `--sb-danger`, `--sb-accent`); forced colours respected.
