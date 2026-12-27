# Radio Group

Mutually exclusive options, all visible. Web: native `<fieldset>`/`<legend>` plus `<input type="radio">` sharing one `name`; React Native: `radiogroup`/`radio` roles on `Pressable` rows. Orientation: `vertical` (default) or `horizontal`. States: unchecked, checked, hover, focus-visible, disabled, invalid, required.

```tsx
import { RadioGroup, RadioGroupItem } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css"; // web only

<RadioGroup label="Theme" value={theme} onValueChange={setTheme} required>
  <RadioGroupItem value="comfort-sage" label="Comfort Sage" description="Soft green." />
  <RadioGroupItem value="ocean-depth" label="Ocean Depth" />
</RadioGroup>
```

Vue uses `v-model` on `RadioGroup`; React Native uses `value`/`onValueChange` like React. `defaultValue` for uncontrolled use (React/RN).

- Group label is the legend; every option has its own visible label (plus optional description).
- Keyboard (native radio behaviour): Tab reaches the checked option (or first when none checked), arrow keys move between options and select, Space selects the focused option. Disabled options are skipped by arrows; a disabled group disables every option (`fieldset disabled`).
- Exactly one option checked at a time; checked state is implicit from the native input.
- Group `description`/`error` wire `aria-describedby` on the fieldset; error sets `aria-invalid` and `role="alert"` — never colour alone.
- Use for 2–7 options that should all be visible; use Select for longer lists.
- Semantic tokens only (`--sb-accent`, `--sb-muted`, `--sb-focus`); forced colours and reduced motion respected. RN rows are ≥44dp with `accessibilityState={{ checked, selected, disabled }}`.
