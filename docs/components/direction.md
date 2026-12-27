# Direction

Reading-direction provider: sets `dir` (`ltr`/`rtl`) on its subtree and publishes it to descendants. Parts: `DirectionProvider` (alias `Direction`), `useDirection`.

```tsx
import { DirectionProvider, useDirection } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/feedback.css"; // web only

<DirectionProvider dir="rtl" lang="ar">
  <p>مرحبا بالعالم</p>
</DirectionProvider>
```

- `dir` is `"ltr"` or `"rtl"`. Set it once at the app root from the locale; nest a provider only for embedded opposite-direction content, and pair it with a correct `lang` so screen readers use the right voice.
- `useDirection()` returns `{ dir, isRTL }` (a ref/composable in Vue) for the rare physical-side decision. Prefer logical CSS (`margin-inline`, `inset-inline-start`) so components flip without code; core helpers `resolveDirection`, `isRtl`, `oppositeDirection` and `directionSide` cover the rest.
- Direction adds no Tab stops and changes no key handling; author the DOM in reading order and let `dir` flip the visuals. Flip only directional glyphs (arrows/chevrons) under rtl — never logos, media or charts.
- React Native honesty: the provider sets context plus Yoga `direction` on its wrapper and defaults from `I18nManager.isRTL`. It never calls `I18nManager.forceRTL`/`allowRTL` — flipping a whole running app needs a reload and is the app's startup decision, not a component's.
- Semantic tokens and logical properties only; never hard-code left/right spacing that breaks under rtl.
