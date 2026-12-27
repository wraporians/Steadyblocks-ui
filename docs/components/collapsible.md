# Collapsible

One optional region that expands and collapses. States: collapsed, expanded, hover, focus-visible, disabled.

```tsx
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/disclosure.css"; // web only

<Collapsible>
  <CollapsibleTrigger>Show advanced options</CollapsibleTrigger>
  <CollapsibleContent>Cache TTL, retry policy and request timeout live here.</CollapsibleContent>
</Collapsible>
```

Vue uses `v-model:open`; React Native uses `open`/`onOpenChange` like React. `defaultOpen` for uncontrolled use.

- The trigger label must describe what expands ("Show advanced options"), never "Click here" or a bare chevron.
- Web trigger is a native `<button>` with `aria-expanded` and `aria-controls`; content is `role="region"` with `aria-labelledby` pointing at the trigger and `hidden` while collapsed.
- Keyboard: Enter/Space toggles; Tab reaches the trigger, then the expanded content. A disabled collapsible is not focusable or toggleable.
- Use Collapsible for one optional region, Accordion for a set of related sections, Dialog for tasks that must interrupt. Do not hide content required to complete a task while collapsed.
- React Native: `Pressable` trigger (≥44dp) with `accessibilityState={{ expanded, disabled }}`; collapsed content is not rendered.
- Semantic tokens only; chevron rotation is removed under `prefers-reduced-motion`, forced colours respected.
