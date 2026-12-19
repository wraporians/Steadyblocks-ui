# Input

Native `<input>` with a visible label, styled only by semantic tokens. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, disabled, readonly, invalid, required.

## React

```tsx
import { Input } from "@wrapcraft/react";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/input.css";

<Input label="Email" type="email" autoComplete="email" required
  description="Work email only." error={error} />
```

## Vue

```vue
<script setup>
import { ref } from "vue";
import { Input } from "@wrapcraft/vue";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/input.css";
const email = ref("");
</script>
<template>
  <Input v-model="email" label="Email" type="email" autocomplete="email" required />
</template>
```

## Accessibility contract

- Visible `<label>` always, associated via `htmlFor`/`for`. Placeholder is never the label.
- `description` and `error` are wired through `aria-describedby`; error also sets `aria-invalid="true"` and `role="alert"`.
- Required shows a visual `*` (hidden from assistive tech; the native `required` attribute carries the meaning).
- Invalid state never relies on colour alone — error text is always shown.
- Set `type`, `autoComplete`, `inputMode` and `name` for the data being collected.
- Focus ring: 2px `--wc-focus` outline with 2px offset on `:focus-visible`; forced-colours uses `Highlight`.
- Minimum target height 44px at `md`/`lg` (36px at `sm` for dense toolbars).
