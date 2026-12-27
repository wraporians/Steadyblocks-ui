# Bubble

Visual message surface inside a Message: variant fill + alignment, grouped corners for consecutive messages from one author. Variants: `user`, `assistant` (default), `system`, `tool`. Positions: `single` (default), `first`, `middle`, `last`. States: default plus variant/position.

```tsx
import { Bubble, Message } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/agent-chat.css"; // web only

<Message author="You" kind="user" status="read">
  <Bubble variant="user" position="first">First of three</Bubble>
</Message>
<Message author="You" kind="user" time="10:42" dateTime="2026-12-21T10:42:00+05:30">
  <Bubble variant="user" position="last">Last carries the tail</Bubble>
</Message>
```

- Bubble is presentation: author, time and status semantics live on the enclosing `Message` article. Pass `label` only when a bubble stands alone, so it still has an accessible name (`role="group"`).
- `user` aligns end (own messages), `assistant`/`system`/`tool` align start; `align` overrides for mirrored layouts. Variant is fill + alignment + the Message author text — never colour alone.
- `position` first/middle/last only tightens the corner facing the neighbour and grouping spacing; it never hides the author from assistive tech — keep one Message per message.
- Bubble itself is never focusable or clickable; links/buttons inside keep natural Tab order, and essential actions are real buttons, not hover-only affordances. Long content wraps; code/tables scroll in their own region.
- React Native: View with token colours, `alignSelf` for alignment, corner radii from the same position rules; string children render as Text in the bubble colour.
- Semantic tokens only (`--sb-accent`, `--sb-on-accent`, `--sb-surface-raised`, `--sb-border`, `--sb-text`); forced colours respected (user bubble uses Highlight).
