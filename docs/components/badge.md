# Badge

Plain-text status label. Variants: `default`, `secondary`, `outline`, `danger`, `success`, `warning`.

```tsx
import { Badge } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/display.css"; // web only

<Badge variant="success">Passed</Badge>
```

- Never clickable — Button for actions, a link for navigation.
- Status meaning must be in the text, never colour alone.
- Semantic tokens only (`--wc-accent`, `--wc-danger`, `--wc-success`, `--wc-warning`).
