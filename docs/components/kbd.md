# Kbd

Keyboard key label for documenting shortcuts. Sizes: `sm`, `md` (default), `lg`. Parts: `Kbd`, `KbdGroup`.

```tsx
import { Kbd, KbdGroup } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/layout.css"; // web only

<p>Open the command palette with <KbdGroup><Kbd aria-label="Command">⌘</Kbd><span aria-hidden="true">+</span><Kbd>K</Kbd></KbdGroup>.</p>
```

- Web renders the semantic `<kbd>` element. It is plain text — never a button, link, chip or badge, and never focusable or clickable.
- Symbol-only keys (⌘, ⌥, ⇧, ⌃) need the spelled-out name for screen readers: `aria-label`/`accessibilityLabel`, or the word in adjacent text. The `+` between keys in a `KbdGroup` is decoration (`aria-hidden`).
- Match the size to the surrounding text and keep the shortcut next to the action it triggers. Use it only for real keyboard keys.
- React Native: key-cap `View` + `Text`, not a press target; string children become the `accessibilityLabel`.
- Semantic tokens only (`--sb-surface-raised`, `--sb-border`, `--sb-text`); forced colours respected.
