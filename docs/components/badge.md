# Badge

Plain-text status label. Variants: `default`, `secondary`, `outline`, `danger`, `success`, `warning`.

```tsx
import { Badge } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<Badge variant="success">Passed</Badge>
```

- Never clickable — Button for actions, a link for navigation.
- Status meaning must be in the text, never colour alone.
- Semantic tokens only (`--sb-accent`, `--sb-danger`, `--sb-success`, `--sb-warning`).
