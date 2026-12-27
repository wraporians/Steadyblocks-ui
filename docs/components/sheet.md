# Sheet

Modal panel anchored to an edge, for a focused sub-task (filters, details, edit form). Sides: `right` (default), `left`, `top`, `bottom`. Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`).

```tsx
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/overlay.css"; // web only

<Sheet side="right">
  <SheetTrigger>Open filters</SheetTrigger>
  <SheetContent title="Filters" description="Narrow the list."
    footer={<SheetClose>Apply filters</SheetClose>}>
    <p>Filter controls…</p>
  </SheetContent>
</Sheet>
```

Vue uses the same parts from `@steadyblocks/vue` with `v-model:open` and a `#footer` slot; React Native uses `open`/`onOpenChange` like React.

- `title` is required on `SheetContent` and becomes the accessible name via `aria-labelledby`; `description` via `aria-describedby`; `aria-modal="true"` while open. Trigger carries `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`.
- Web renders the native `<dialog>` with `showModal`: focus moves in on open, Tab/Shift+Tab cycle inside (focus trap), Escape and backdrop/overlay click close, and focus returns to the trigger/opener. Close button is labelled (`closeLabel`, default "Close sheet").
- Sheet is modal: never render a second modal over it. Use Dialog for centred confirmations, Drawer for bottom-first mobile actions, Popover for non-modal panels.
- React Native: native `Modal` anchored to `side`, backdrop press and Android back close, title is a header, trigger/close are ≥44dp `Pressable`s with expanded state.
- Semantic tokens only; forced colours respected.
