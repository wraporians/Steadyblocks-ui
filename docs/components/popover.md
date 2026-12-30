# Popover

Non-modal anchored panel for small interactive content. Sides: `top`, `bottom` (default), `left`, `right`; align `start`, `center` (default), `end`. Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`).

```tsx
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/overlay.css"; // web only

<Popover side="bottom" align="start">
  <PopoverTrigger>Filters</PopoverTrigger>
  <PopoverContent>
    <p>Filter options…</p>
    <PopoverClose>Done</PopoverClose>
  </PopoverContent>
</Popover>
```

Vue uses the same parts from `@steadyblocks/vue` with `v-model:open`; React Native uses `open`/`onOpenChange` like React.

- Trigger is a native button with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; content is a non-modal `role="dialog"` labelled by the trigger (or pass `aria-label`), hidden while closed.
- Enter/Space toggles. Tab moves into the content and on through the page — focus is never trapped. Escape closes and returns focus to the trigger; pointer down outside closes.
- The trigger label names what opens ("Filters"), never "Click here". Do not hide content required to complete a task in a closed popover.
- Use Dialog/Sheet when the task must interrupt; Tooltip for a short non-interactive hint; HoverCard for a hover preview.
- React Native: `Pressable` trigger (≥44dp, `accessibilityState={{ expanded, disabled }}`) toggles a native `Modal` panel; backdrop press and Android back close.
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the trigger-facing edge/corner for the chosen `side`/`align` (`--sb-motion-base`, `--sb-ease-out`; Tooltip/HoverCard share it, Sheet/Drawer scale from their anchored side at `--sb-motion-slow`). Focus is never delayed or moved by it; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native keeps the native Modal presentation.
- Semantic tokens only; forced colours respected.
