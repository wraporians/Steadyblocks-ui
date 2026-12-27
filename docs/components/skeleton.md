# Skeleton

Decorative loading placeholder. Variants: `text`, `circular`, `rectangular`; `width`/`height` size it. Pulse animation is removed under `prefers-reduced-motion`.

```tsx
import { Skeleton } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<div aria-busy="true">
  <Skeleton variant="circular" width={40} />
  <Skeleton variant="text" width="70%" />
</div>
```

- Always `aria-hidden`; announce loading once on the region (`aria-busy` + status text).
- Match the shape of the content it replaces to avoid layout shift.
