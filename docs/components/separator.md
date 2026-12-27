# Separator

Divider, `horizontal` (default) or `vertical`. Decorative by default (hidden from assistive tech); `decorative={false}` renders a semantic divider (`<hr>` horizontally, `role="separator"` vertically).

```tsx
import { Separator } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<Separator />
<Separator orientation="vertical" />
```

- Vertical separators take height from their container.
- Colour is `--sb-border` only.
