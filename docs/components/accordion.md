# Accordion

Related sections that expand and collapse. Type: `single` (default, one panel open) or `multiple` (any number). States: collapsed, expanded, hover, focus-visible, disabled.

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/disclosure.css"; // web only

<Accordion defaultValue="shipping">
  <AccordionItem value="shipping">
    <AccordionTrigger>Shipping</AccordionTrigger>
    <AccordionContent>Orders ship within 2 business days.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>Returns</AccordionTrigger>
    <AccordionContent>Free returns within 30 days.</AccordionContent>
  </AccordionItem>
</Accordion>
```

Vue uses `v-model` on `Accordion`; React Native uses `value`/`onValueChange` like React. `defaultValue` for uncontrolled use (string for single, string list for multiple). `collapsible={false}` (single only) keeps one panel always open.

- Every item needs a stable `value` and a trigger label describing its panel — never "Click here".
- Web trigger is a native `<button>` inside a heading (`headingLevel`, default 3 — fit it to the page outline) with `aria-expanded` and `aria-controls`; the panel is `role="region"` with `aria-labelledby` pointing at the trigger and `hidden` while collapsed.
- Keyboard: Enter/Space toggles, ArrowDown/ArrowUp move between triggers, Home/End jump to first/last, Tab moves through in order. Disabled items are skipped and not toggleable.
- Do not hide content the user must see to complete a task inside a collapsed panel.
- React Native: `Pressable` triggers (≥44dp) with `accessibilityState={{ expanded, disabled }}`; collapsed content is not rendered.
- Semantic tokens only; chevron rotation is removed under `prefers-reduced-motion`, forced colours respected.
