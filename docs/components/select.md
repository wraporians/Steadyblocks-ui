# Select

Custom listbox select with grouped options: combobox trigger, `aria-activedescendant` highlight, type-ahead. Sizes: `sm`, `md` (default), `lg`. States: closed, open, hover, focus-visible, disabled, invalid, required.

```tsx
import { Select } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/data.css"; // web only

<Select label="Country" placeholder="Choose a country"
  options={[{ value: "in", label: "India", group: "Asia" }]}
  value={country} onValueChange={setCountry} required />
```

- Visible label always; placeholder is the empty-state prompt, never the label or a value. `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`.
- Options are `{ value, label, disabled?, group? }` with stable values and text labels; disabled options stay visible, are skipped by arrows and never selectable.
- Enter/Space/ArrowDown/ArrowUp opens highlighting the selected (or first enabled) option; arrows wrap, Home/End jump, type-ahead matches label starts, Enter/Space commits, Escape cancels without changing the value, Tab closes and moves on.
- Controlled (`value`/`onValueChange`, Vue `v-model`) or uncontrolled (`defaultValue`); `name` renders a hidden input on web for form submission.
- Prefer NativeSelect when the platform picker is fine; use Select for grouped options or consistent cross-platform styling.
- React Native: combobox trigger (≥44dp, expanded state, value text) opening a Modal radio option list with group headings; backdrop/Android back close.
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the trigger edge (`--sb-motion-fast`). Focus stays on the trigger throughout; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native keeps the native Modal presentation.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
