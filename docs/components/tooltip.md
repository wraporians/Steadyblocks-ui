# Tooltip

Short plain-text hint shown on hover and keyboard focus. Sides: `top` (default), `bottom`, `left`, `right`; align `start`, `center` (default), `end`. `openDelay` default 400ms, `closeDelay` default 0ms.

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/overlay.css"; // web only

<Tooltip>
  <TooltipTrigger aria-label="Save">Save</TooltipTrigger>
  <TooltipContent>Save changes</TooltipContent>
</Tooltip>
```

Vue uses the same parts from `@steadyblocks/vue` (`v-model:open` only if you must control it); React Native opens on press.

- Content is `role="tooltip"`, wired to the trigger with `aria-describedby`, hidden while closed, and `pointer-events: none`.
- Hover or focus shows it after `openDelay`; leave/blur hides it after `closeDelay`; Escape hides it without moving focus.
- Plain text only: never links, buttons, form controls, essential instructions or error text. A tooltip supplements the trigger label — icon-only triggers still need `aria-label`.
- React Native has no hover: pressing the trigger (≥44dp, expanded state) toggles the hint in a `Modal`; pass the same text as `hint` on `TooltipTrigger` so it is also the `accessibilityHint`. Keep it non-essential.
- Semantic tokens only; forced colours respected.
