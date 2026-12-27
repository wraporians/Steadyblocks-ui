# Drawer

Modal bottom-first panel for mobile-style actions. Sides: `bottom` (default), `top`, `left`, `right`. Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`).

```tsx
import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/overlay.css"; // web only

<Drawer>
  <DrawerTrigger>Actions</DrawerTrigger>
  <DrawerContent title="Actions" footer={<DrawerClose>Cancel</DrawerClose>}>
    <Button variant="secondary">Share</Button>
    <Button variant="danger">Delete</Button>
  </DrawerContent>
</Drawer>
```

Vue uses the same parts from `@steadyblocks/vue` with `v-model:open` and a `#footer` slot; React Native uses `open`/`onOpenChange` like React.

- `title` is required on `DrawerContent` and becomes the accessible name via `aria-labelledby`; `description` via `aria-describedby`; `aria-modal="true"` while open. Trigger carries `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`.
- Web renders the native `<dialog>` with `showModal`: focus moves in on open, Tab/Shift+Tab cycle inside (focus trap), Escape and backdrop/overlay click close, and focus returns to the trigger/opener. Close button is labelled (`closeLabel`, default "Close drawer").
- **Honest limit:** the drag handle is a visual affordance only (`aria-hidden`) — there is no drag or swipe-to-dismiss in this release. Every action must also be a real button inside; do not promise swipe-to-dismiss.
- Use Sheet for edge panels with forms, Dialog for centred confirmations.
- React Native: native `Modal` anchored to `side`, backdrop press and Android back close, handle hidden from assistive tech, trigger/close are ≥44dp `Pressable`s with expanded state.
- Semantic tokens only; forced colours respected.
