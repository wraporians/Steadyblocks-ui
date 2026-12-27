# Textarea

Native multiline `<textarea>` with a visible label, styled only by semantic tokens. Sizes: `sm`, `md` (default), `lg`; `rows` defaults to 4. States: default, hover, focus-visible, disabled, readonly, invalid, required.

```tsx
import { Textarea } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css"; // web only

<Textarea label="Feedback" description="What worked, what did not?"
  error={error} required rows={4} />
```

- Visible label always, associated via `htmlFor`/`for`. Placeholder is never the label.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"` — never colour alone.
- Enter inserts a newline; it never submits. Native editing keys are preserved; focus is never trapped.
- Set `rows` for the expected answer length; `maxLength` only with a visible counter or hint.
- React Native: multiline `TextInput` (`textAlignVertical="top"`), description/error feed `accessibilityHint`, `disabled`/`readOnly` map to `editable={false}`.
- Focus ring: 2px `--sb-focus` outline, 2px offset on `:focus-visible`; forced colours uses `Highlight`; reduced motion removes transitions.
