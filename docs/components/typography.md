# Typography

Type scale with semantic elements. Variants: `h1`, `h2`, `h3`, `h4`, `lead`, `body` (default), `small`, `muted`, `code`.

```tsx
import { Typography } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/layout.css"; // web only

<Typography variant="h1">Comfort tokens, honest contracts</Typography>
<Typography variant="lead">Four curated palettes, light and dark.</Typography>
<Typography>Body text keeps a readable measure and comfortable leading.</Typography>
<Typography variant="muted">Supporting detail, still AA contrast.</Typography>
```

- The variant picks the element: `h1`–`h4` headings, `lead`/`body`/`muted` paragraphs, `small`, `code`. One `h1` per page; heading levels must not skip.
- Need a different visual size than the outline level? Keep the variant for looks and set `as` for the element — e.g. `variant="h2" as="h3"` renders an `<h3>` at h2 size. Never pick a heading variant just for its size.
- `lead`/`body`/`muted` keep a 65ch measure and 1.6+ leading on web; `muted` is `--sb-muted` (AA-tested in every palette) and never the only carrier of meaning. `code` is inline code, not a code block.
- Not focusable, no keyboard behaviour; links inside keep their own semantics.
- React Native: `Text` with the native scale; heading variants (or a heading `as`) announce with `accessibilityRole="header"`, `muted`/`lead` use the muted token, `code` is monospace on the surface token.
- Semantic tokens only; do not hard-code colours or font sizes inline.
