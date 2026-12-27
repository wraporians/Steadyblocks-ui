# Marker

Inline state marker beside a label, row or field. The label is always visible text — never a colour-only dot. Variants: `default`, `info`, `success`, `warning`, `danger`. Sizes: `sm`, `md`.

```tsx
import { Marker } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/feedback.css"; // web only

<p>Invoice 1042 <Marker variant="warning" label="Overdue" /></p>
<p>Sync <Marker variant="success" label="Saved" /></p>
```

- Always pass `label` text naming the state ("Saved", "3 errors", "Overdue"); the variant only tints it and the glyph is decorative (`aria-hidden`). Screen readers read the words.
- Plain inline text: never focusable, never a button/link/chip target. Keep it next to the thing it describes so the association reads in order.
- Use Badge for a standalone status pill and Alert/Toast for messages; Marker is the inline annotation. If the state change must announce, place it inside a polite live region owned by the surrounding status area.
- React Native: inline `View` + `Text`, label as the `accessibilityLabel`, glyph hidden from assistive tech.
- Semantic tokens only (`--sb-accent`, `--sb-success`, `--sb-warning`, `--sb-danger`, `--sb-muted`); forced colours respected.
