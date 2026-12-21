# ScrollArea

Labelled, keyboard-focusable native scroll region with a styled scrollbar. Orientations: `vertical` (default), `horizontal`, `both`. States: default, hover, focus-visible, scrolling.

```tsx
import { ScrollArea } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/data.css"; // web only

<ScrollArea label="Release notes" maxHeight={240}>
  {notes.map((note) => <p key={note}>{note}</p>)}
</ScrollArea>
```

- `label` is required: the viewport is a `role="region"` with that accessible name and `tabIndex={0}`, so keyboard users can reach it and scroll with arrows/PageUp/PageDown/Home/End natively.
- Set a real bound (`maxHeight`/`maxWidth`); unbounded content belongs in normal page flow. Never nest scroll areas or hide essential content inside one.
- Native scrolling only — no wheel/touch hijacking, no focus trap; interactive children stay reachable by Tab in order and scroll into view natively.
- React Native: maps to ScrollView (`horizontal` for horizontal orientation, indicators per orientation) with the same label; `both` shows both indicators with vertical scrolling.
- Semantic tokens only (`--wc-surface-raised`, `--wc-border`, `--wc-muted`, `--wc-focus`); forced colours respected.
