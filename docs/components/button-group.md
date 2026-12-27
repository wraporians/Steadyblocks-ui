# Button Group

Related actions attached into one unit with shared borders and radius. Orientation: `horizontal` (default), `vertical`. States: default, hover, focus-visible, disabled (on the child buttons).

```tsx
import { Button, ButtonGroup } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/layout.css"; // web only
import "@steadyblocks/tokens/button.css";

<ButtonGroup label="Text alignment">
  <Button variant="secondary">Left</Button>
  <Button variant="secondary">Center</Button>
  <Button variant="secondary">Right</Button>
</ButtonGroup>
```

- Always pass `label` naming the set — the group is `role="group"` with that accessible name (`orientation` is visual only — `aria-orientation` is not valid on `role="group"`). The group itself is not focusable.
- Children keep their own semantics: `Button`, `Toggle` (`aria-pressed` for a chosen option), or links. Tab reaches each in order; there is no roving tabindex or arrow-key handling — switching views is Tabs, a single on/off is Toggle.
- Attached borders/radius come from `layout.css` (square inner corners, 1px border overlap, focus ring raised above neighbours). Do not re-add gaps or margins. `ButtonGroupSeparator` is an `aria-hidden` divider between attached buttons.
- Group 2–5 related actions; disabled belongs to the child button.
- React Native: container is `accessibilityRole="toolbar"` with the label; outer corners stay rounded and borders overlap by 1dp (children must accept a `style` prop — Steadyblocks `Button`/`Toggle` do) and keep ≥44dp targets.
- Semantic tokens only; forced colours respected.
