# Dialog

Modal dialog on the native `<dialog>` element (`showModal`), styled only by semantic tokens. Sizes: `sm`, `md` (default), `lg`. Controlled in both adapters.

## React

```tsx
import { Button, Dialog } from "@wrapcraft/react";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/dialog.css";
import "@wrapcraft/tokens/button.css";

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
import { Button, Dialog } from "@wrapcraft/vue";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/dialog.css";
import "@wrapcraft/tokens/button.css";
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

## Accessibility contract

- `title` is required and becomes the accessible name via `aria-labelledby`; `description` via `aria-describedby`. `aria-modal="true"` while open.
- Focus moves into the dialog on open; Tab / Shift+Tab cycle inside (focus trap, native `showModal` plus the core `trapTabTarget` contract).
- Escape closes; backdrop click closes; the close button is labelled (`closeLabel`, default "Close dialog").
- Focus returns to the element that opened the dialog on close.
- Use a modal only for tasks that must interrupt. Destructive confirmations name the action ("Delete project", not "OK").
