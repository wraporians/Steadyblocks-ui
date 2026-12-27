# NativeSelect

A real native `<select>` with a visible label — the platform picker, type-ahead and keyboard behaviour come free, nothing is reimplemented. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, disabled, invalid, required.

```tsx
import { NativeSelect } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form-advanced.css"; // web only

<NativeSelect label="Country" placeholder="Choose a country" required
  options={[
    { value: "in", label: "India" },
    { value: "sg", label: "Singapore", disabled: true },
  ]} />
```

- Visible label always, associated via `htmlFor`/`for`. `placeholder` is the empty first option (`value=""`), never the label: it is disabled when `required` (no empty submission) and selectable as "no choice" when not.
- Every option needs a stable `value` and a plain-text `label`; unavailable choices stay visible as `disabled` options instead of disappearing. Web also accepts `<option>` children. Core helper `nativeSelectOptionIssues` flags blank labels and duplicate values.
- Controlled (`value`/`onValueChange`, Vue `v-model`) or uncontrolled (`defaultValue`). Arrow keys, type-ahead, Enter/Space and Escape are native platform behaviour; focus is never trapped.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`.
- Use NativeSelect for long lists and platform pickers; RadioGroup for 2–7 options that should all stay visible.
- React Native has no native select element: the adapter renders a combobox trigger (≥44dp, `accessibilityState` expanded/disabled, selected value as `accessibilityValue` text) opening a Modal option list with radio semantics (≥44dp rows, selected check, disabled options inert; backdrop and Android back close). It does not invent a picker import.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-muted`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
