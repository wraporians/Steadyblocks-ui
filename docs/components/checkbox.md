# Checkbox

Native `<input type="checkbox">` with a visible label; the whole row is the target (≥44px at md). Sizes: `sm`, `md` (default), `lg`. States: unchecked, checked, indeterminate, hover, focus-visible, disabled, invalid, required.

```tsx
import { Checkbox } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native (checked/onCheckedChange)
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css"; // web only

<Checkbox label="Email me product updates" description="One email a month." />
<Checkbox label="Select all components" indeterminate />
```

- Space toggles (native behaviour); Enter does not. Tab order is natural, focus never trapped.
- Checked state is implicit from the native input; `indeterminate` sets the DOM property and `aria-checked="mixed"`. Indeterminate is only for a parent with some children checked — not a third value to submit.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`.
- State reads from the check mark/dash plus label, never colour alone. Disabled is not focusable or toggleable.
- React Native: `Pressable` with `accessibilityRole="checkbox"`, `accessibilityState={{ checked: true | false | "mixed", disabled }}`, ≥44dp row.
- Semantic tokens only (`--sb-accent`, `--sb-on-accent`, `--sb-muted`, `--sb-focus`); forced colours and reduced motion respected.
