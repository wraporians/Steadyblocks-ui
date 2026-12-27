# Card

Container with header/title/description/content/footer parts, styled only by semantic tokens. Variants: `elevated` (default), `outlined`, `flat`. `as` selects `div` (default), `article` or `section`.

## React

```tsx
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/card.css";
import "@steadyblocks/tokens/button.css";

<Card as="article">
  <CardHeader>
    <CardTitle as="h2">Comfort Sage</CardTitle>
    <CardDescription>Softened dark theme.</CardDescription>
  </CardHeader>
  <CardContent>4 curated palettes × light/dark.</CardContent>
  <CardFooter><Button>Use theme</Button></CardFooter>
</Card>
```

## Vue

```vue
<script setup>
import { Card, CardHeader, CardTitle, CardContent } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/card.css";
</script>
<template>
  <Card as="article">
    <CardHeader><CardTitle as="h2">Comfort Sage</CardTitle></CardHeader>
    <CardContent>4 curated palettes × light/dark.</CardContent>
  </Card>
</template>
```

## React Native

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "@steadyblocks/react-native";

<Card>
  <CardHeader><CardTitle>Comfort Sage</CardTitle><CardDescription>Softened dark theme.</CardDescription></CardHeader>
  <CardContent><CardDescription>4 curated palettes × light/dark.</CardDescription></CardContent>
  <CardFooter><Button>Use theme</Button></CardFooter>
</Card>
```

`View`/`Text` parts; `CardTitle` is `accessibilityRole="header"`; never a press target. See `docs/react-native.md`.

## Accessibility contract

- The card itself is not focusable and never a click target. Whole-card navigation uses one real link with class `sb-card__link` (stretched-link pattern); the focus ring wraps the card.
- `CardTitle` renders a heading — pick the level (`as="h2"`…`h6`) that fits the page outline.
- Do not nest interactive elements inside a stretched link; other controls stay above it.
