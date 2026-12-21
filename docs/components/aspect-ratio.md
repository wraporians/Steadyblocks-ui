# Aspect Ratio

Reserves a width/height box before media loads, so the page does not shift. `ratio` is width/height (default `16/9`); invalid or non-positive values fall back to 16/9. States: default, loading (space reserved while media loads).

```tsx
import { AspectRatio } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/layout.css"; // web only

<AspectRatio ratio={16 / 9}>
  <img src="/hero.jpg" alt="Team reviewing the new dashboard" />
</AspectRatio>
```

- The child fills the box (`object-fit: cover` on web; absolute-fill container on React Native). Put one media element inside.
- The box has no role and is not focusable — the child carries its own accessible name: `alt` on images (`alt=""` only when decorative), a title/label on embeds and videos, `accessibilityLabel` on React Native.
- Common ratios: `16/9` video, `4/3` photo, `1` square, `3/4` portrait. Width comes from the parent; height follows the ratio.
- Semantic tokens only (`--wc-surface` placeholder background); forced colours respected.
