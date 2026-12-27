# Tabs

Views switched in place. Orientation: `horizontal` (default) or `vertical`. Activation: `automatic` (default, arrows select) or `manual` (arrows move, Enter/Space selects). States: selected, unselected, hover, focus-visible, disabled.

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/disclosure.css"; // web only

<Tabs defaultValue="general">
  <TabsList label="Settings">
    <TabsTrigger value="general">General</TabsTrigger>
    <TabsTrigger value="billing">Billing</TabsTrigger>
  </TabsList>
  <TabsContent value="general">Workspace name and timezone.</TabsContent>
  <TabsContent value="billing">Plan and invoices.</TabsContent>
</Tabs>
```

Vue uses `v-model` on `Tabs`; React Native uses `value`/`onValueChange` like React. `defaultValue` for uncontrolled use; without either, the first enabled tab is selected.

- Every tab needs a stable `value` and a short visible label; label the tablist (`label` on `TabsList`) naming the set.
- `role="tablist"` / `role="tab"` (`aria-selected`, `aria-controls`) / `role="tabpanel"` (`aria-labelledby`, `hidden` while unselected, focusable). Roving tabindex: the selected tab is the only tab stop in the list.
- Keyboard: ArrowRight/ArrowLeft move (horizontal), ArrowDown/ArrowUp when vertical; movement wraps and skips disabled tabs. Home/End jump to first/last enabled tab. Automatic activation selects on move; manual activation selects with Enter/Space.
- Tabs switch views in place — never page navigation (use links) or ordered steps. Do not put required form fields in an unselected panel.
- Selected state is weight + underline bar, never colour alone.
- React Native: `tablist`/`tab` roles on `Pressable` tabs (≥44dp) with `accessibilityState={{ selected, disabled }}`; horizontal lists scroll instead of squeezing labels; only the selected panel renders.
- Semantic tokens only; forced colours respected.
