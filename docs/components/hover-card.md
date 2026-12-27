# Hover Card

Rich preview of a linked thing (person, repo, product) on hover and keyboard focus. Sides: `top`, `bottom` (default), `left`, `right`; align `start`, `center` (default), `end`. `openDelay` default 700ms, `closeDelay` default 300ms.

```tsx
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/overlay.css"; // web only

<HoverCard>
  <HoverCardTrigger href="/people/suraj">@suraj</HoverCardTrigger>
  <HoverCardContent>
    <strong>Suraj Sanwal</strong>
    <p>Senior Experience Engineer…</p>
    <a href="/people/suraj">View profile</a>
  </HoverCardContent>
</HoverCard>
```

Vue uses the same parts from `@steadyblocks/vue` (`v-model:open` to control); React Native opens on press.

- Trigger is a real link when `href` is passed, otherwise a native button; it carries `aria-expanded`/`aria-controls`. Content is a non-modal `role="dialog"` labelled by the trigger, hidden while closed.
- Hover/focus opens after `openDelay`; moving into the card keeps it open; leaving or blurring out of both closes after `closeDelay`. Tab can reach links inside; focus is never trapped. Escape closes and returns focus to the trigger.
- The trigger must work without the card: never hide essential actions or information only in a hover card.
- React Native: `Pressable` trigger (≥44dp, expanded state) toggles a `Modal` preview; navigation stays the app's job.
- Semantic tokens only; forced colours respected.
