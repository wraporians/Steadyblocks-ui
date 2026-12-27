# Avatar

Image with initials fallback. Sizes: `sm`, `md`, `lg`. Always pass `name` — it drives the image alt, the initials fallback and the accessible label.

```tsx
import { Avatar } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<Avatar name="Suraj Sanwal" src="/avatar.png" />
<Avatar name="Ada Lovelace" size="lg" />
```

- Broken/missing images fall back to initials automatically.
- `alt=""` only when the name is already adjacent text (web).
- Not focusable; wrap in a real link/button to navigate.
