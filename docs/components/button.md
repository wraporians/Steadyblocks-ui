# Button

Native `<button>`, styled only by semantic tokens. Variants: `primary` (default), `secondary`, `ghost`, `danger`. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, active, disabled, loading.

## React

```tsx
import { Button } from "@wrapcraft/react";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/button.css";

<Button onClick={save}>Save changes</Button>
<Button variant="secondary">Cancel</Button>
<Button loading>Saving</Button>
<Button aria-label="Close">×</Button>
```

## Vue

```vue
<script setup>
import { Button } from "@wrapcraft/vue";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/button.css";
</script>
<template><Button variant="secondary">Cancel</Button></template>
```

## Accessibility contract

- Native button element: Enter/Space activate, Tab order is natural, focus is never trapped.
- `type="button"` by default; use `type="submit"` only for form submission.
- Icon-only buttons require `aria-label`.
- Loading keeps the label visible, sets `aria-busy="true"`, disables activation, and hides the spinner from assistive tech (`aria-hidden`).
- Focus ring: 2px `--wc-focus` outline with 2px offset on `:focus-visible`; forced-colours mode uses `Highlight`.
- Minimum target height 44px at `md`/`lg` (36px at `sm` for dense toolbars).
- Reduced motion is respected for transitions and the spinner.

## Themes

Set palette and mode on `<html>` or any subtree:

```html
<html data-wc-palette="ocean-depth" data-wc-mode="dark">
```

12 palettes (comfort-sage, ocean-depth, indigo-studio, violet-dusk, rosewood, terracotta, amber-sand, slate-mono, teal-lagoon, crimson-signal, citrus-pop, espresso), each light and dark, comfort-tuned (no pure-black surfaces, softened text). Every palette/mode passes WCAG AA (≥4.5:1) for text, muted, accent and on-accent pairs — enforced by tests in `packages/tokens/test`.
