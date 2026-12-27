# Dialog

Modal dialog: native `<dialog>` element (`showModal`) on web, native `Modal` on React Native, styled only by semantic tokens. Sizes: `sm`, `md` (default), `lg`. Controlled in every adapter — you own the open state.

## React

```tsx
import { Button, Dialog } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/button.css";

<Dialog open={open} onClose={() => setOpen(false)}
  title="Delete project?" description="This cannot be undone."
  footer={<>
    <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="danger" onClick={remove}>Delete project</Button>
  </>}>
  <p>Body content.</p>
</Dialog>
```

## Vue

```vue
<script setup>
import { ref } from "vue";
import { Button, Dialog } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/button.css";
const open = ref(false);
</script>
<template>
  <Dialog v-model:open="open" title="Delete project?" description="This cannot be undone.">
    <p>Body content.</p>
    <template #footer>
      <Button variant="danger" @click="open = false">Delete project</Button>
    </template>
  </Dialog>
</template>
```

## React Native

Same controlled API as React (`open` / `onClose` / `title` / `description` /
`footer` / `size` / `closeLabel`); no CSS — colours are JS token values from
`SteadyblocksProvider`, and `style` replaces `className`.

```tsx
import { useState } from "react";
import { Button, Dialog, SteadyblocksProvider } from "@steadyblocks/react-native";

const [open, setOpen] = useState(false);
<SteadyblocksProvider>
  <Button variant="danger" onPress={() => setOpen(true)}>Delete project…</Button>
  <Dialog open={open} onClose={() => setOpen(false)}
    title="Delete project?" description="This cannot be undone."
    footer={<>
      <Button variant="secondary" onPress={() => setOpen(false)}>Cancel</Button>
      <Button variant="danger" onPress={remove}>Delete project</Button>
    </>}>
    Body content.
  </Dialog>
</SteadyblocksProvider>
```

Comfort axes come from the provider — `comfort={{ density, motion, textSize }}`
(the native equivalent of `data-sb-density` / `data-sb-motion` /
`data-sb-text-size`): density drives padding/gap (the close target stays
≥44dp), text-size scales the title/description, and `motion: "reduced"` /
`"none"` (or the OS reduce-motion setting) disables the fade.

## Accessibility contract

- `title` is required and becomes the accessible name (`aria-labelledby` on web; the modal `accessibilityLabel` on React Native when it is a string — pass `accessibilityLabel` for a non-string title). `description` is `aria-describedby` on web and the `accessibilityHint` on React Native.
- Web: `aria-modal="true"` while open; focus moves into the dialog on open; Tab / Shift+Tab cycle inside (focus trap, native `showModal` plus the core `trapTabTarget` contract); Escape closes; backdrop click closes; focus returns to the element that opened the dialog on close.
- React Native: native `Modal` with `accessibilityViewIsModal`, so VoiceOver/TalkBack stay inside the panel (there is no DOM focus trap or Escape key to port). Accessibility focus moves to the title on open. Android back, backdrop press, the close button and the iOS accessibility-escape gesture all call `onClose`; the backdrop is hidden from assistive tech so it does not duplicate the close button. Focus return to the opener is the platform Modal's job — the controlled API has no opener handle.
- The close button is labelled (`closeLabel`, default "Close dialog") and is a ≥44dp target on React Native.
- Use a modal only for tasks that must interrupt. Destructive confirmations name the action ("Delete project", not "OK").
