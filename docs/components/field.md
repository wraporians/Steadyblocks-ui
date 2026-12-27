# Field

Label, description and error chrome around exactly one control. Field wires the control's `id`, `aria-describedby` (description + error), `aria-invalid`, `required` and `disabled` for you — do not repeat the label inside the control. Orientation: `vertical` (default), `horizontal`. States: default, invalid, required, disabled.

```tsx
import { Field } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form-advanced.css"; // web only
import "@steadyblocks/tokens/input.css"; // if the control inside is Input

<Field label="Email" description="Work email only." required>
  <input className="sb-input sb-input--md" type="email" autoComplete="email" />
</Field>
```

- Visible label always, associated via `htmlFor`/`for` matching the control id (the child's own id wins, otherwise Field generates one; pass `htmlFor` to pin it). Required shows a visual `*` hidden from assistive tech; the control's native `required` carries the meaning.
- `description`/`error` wire `aria-describedby` (an existing describedby on the control is preserved first); error sets `aria-invalid` and `role="alert"` — never colour alone.
- Field adds no tab stops and no role of its own; the control inside keeps its semantics and accessible name. Focus is never trapped.
- React also accepts a render function receiving `{ id, aria-describedby, aria-invalid, required, disabled }` to spread yourself; Vue's default slot receives the same props.
- React Native: label/description/error are `Text`; Field clones the control with `accessibilityLabel` (from `label`), `accessibilityHint` (description/error), `aria-invalid` and `aria-required`. There is no label element on RN.
- Semantic tokens only (`--sb-text`, `--sb-muted`, `--sb-danger`); forced colours respected.
