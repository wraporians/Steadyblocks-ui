# ToggleGroup

A labelled group of pressed/unpressed buttons: `type="single"` for one-of choices that may be empty, `type="multiple"` for independent toggles. States: pressed, unpressed, hover, focus-visible, disabled. Variants: `default`, `outline`. Sizes: `sm`, `md` (default), `lg`. Orientations: `horizontal` (default), `vertical`.

```tsx
import { ToggleGroup, ToggleGroupItem } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/navigation.css"; // web only

<ToggleGroup label="Text alignment" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left">Left</ToggleGroupItem>
  <ToggleGroupItem value="center">Center</ToggleGroupItem>
  <ToggleGroupItem value="right">Right</ToggleGroupItem>
</ToggleGroup>

<ToggleGroup label="Formatting" type="multiple" value={format} onValueChange={setFormat}>
  <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
  <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
</ToggleGroup>
```

- `label` is required and names the set (`role="group"` + `aria-label`); icon-only items need `aria-label`/`accessibilityLabel` naming what they toggle.
- Items are buttons with `aria-pressed`; pressed state is fill + weight + `aria-pressed`, never colour alone. Single allows zero or one pressed (pressing the pressed item clears it); multiple allows any number. Use RadioGroup when exactly one value is required and submitted, Tabs for panels, Switch for settings that apply immediately.
- Tab reaches the group once (roving tabindex); ArrowLeft/ArrowRight (ArrowUp/ArrowDown when vertical) move focus without changing the value, Home/End jump, disabled items are skipped. Enter/Space presses/unpresses.
- Controlled (`value`/`onValueChange` — string for single, `string[]` for multiple; Vue `v-model`) or uncontrolled (`defaultValue`). The core `toggleGroupNextValue` helper is the shared transition.
- React Native: items are ≥44dp Pressables (sm via hitSlop) with pressed mapped to `accessibilityState` selected; the group carries the label with a toolbar role.
- Semantic tokens only (`--sb-accent`, `--sb-on-accent`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
