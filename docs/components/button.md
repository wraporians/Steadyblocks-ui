# Button

Native `<button>`, styled only by semantic tokens. Variants: `primary` (default), `secondary`, `ghost`, `danger`. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, active, disabled, loading.

## React

```tsx
import { Button } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";

<Button onClick={save}>Save changes</Button>
<Button variant="secondary">Cancel</Button>
<Button loading>Saving</Button>
<Button aria-label="Close">×</Button>
```

## Vue

```vue
<script setup>
import { Button } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
</script>
<template><Button variant="secondary">Cancel</Button></template>
```

## React Native

```tsx
import { SteadyblocksProvider, Button } from "@steadyblocks/react-native";

<SteadyblocksProvider palette="ocean-depth" mode="system">
  <Button onPress={save}>Save changes</Button>
  <Button variant="danger" loading={deleting}>Delete</Button>
</SteadyblocksProvider>
```

`Pressable` with `accessibilityRole="button"`; string children become the `accessibilityLabel` (icon-only must pass it explicitly); loading sets `accessibilityState={{disabled:true,busy:true}}` and shows `ActivityIndicator`; touch target ≥44dp (sm via `hitSlop`). See `docs/react-native.md`.

## Accessibility contract

- Native button element: Enter/Space activate, Tab order is natural, focus is never trapped.
- `type="button"` by default; use `type="submit"` only for form submission.
- Icon-only buttons require `aria-label`.
- Loading keeps the label visible, sets `aria-busy="true"`, disables activation, and hides the spinner from assistive tech (`aria-hidden`).
- Focus ring: 2px `--sb-focus` outline with 2px offset on `:focus-visible`; forced-colours mode uses `Highlight`.
- Minimum target height 44px at `md`/`lg` (36px at `sm` for dense toolbars).
- Reduced motion is respected for transitions and the spinner.

## Themes

Set palette and mode on `<html>` or any subtree:

```html
<html data-sb-palette="ocean-depth" data-sb-mode="dark">
```

4 curated palettes (comfort-sage, ocean-depth, slate-mono, terracotta), each light and dark, comfort-tuned (no pure-black surfaces, softened text); 8 earlier palettes are deprecated but still resolve. Comfort axes: data-sb-density/data-sb-motion/data-sb-text-size (docs/theming.md). Every palette/mode passes WCAG AA (≥4.5:1) for text, muted, accent and on-accent pairs — enforced by tests in `packages/tokens/test`.
