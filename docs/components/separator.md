# Separator

Divider, `horizontal` (default) or `vertical`. Decorative by default (hidden from assistive tech); `decorative={false}` renders a semantic divider (`<hr>` horizontally, `role="separator"` vertically).

```tsx
import { Separator } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/display.css"; // web only

<Separator />
<Separator orientation="vertical" />
```

- Vertical separators take height from their container.
- Colour is `--wc-border` only.
