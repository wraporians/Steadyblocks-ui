# Avatar

Image with initials fallback. Sizes: `sm`, `md`, `lg`. Always pass `name` — it drives the image alt, the initials fallback and the accessible label.

```tsx
import { Avatar } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/display.css"; // web only

<Avatar name="Suraj Sanwal" src="/avatar.png" />
<Avatar name="Ada Lovelace" size="lg" />
```

- Broken/missing images fall back to initials automatically.
- Web images render with `referrerPolicy="no-referrer"`, so avatar hosts do not receive the page URL as Referer.
- `alt=""` only when the name is already adjacent text (web).
- Not focusable; wrap in a real link/button to navigate.
