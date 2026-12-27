# Label

Visible label for a form control. States: default, required, disabled.

```tsx
import { Label, Input } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css"; // web only

<Label htmlFor="email" required>Email</Label>
```

- Associate with `htmlFor` (React) / `for` (Vue) matching the control id, or wrap the control. Clicking the label focuses/activates the control.
- Every control needs a visible label; placeholder is never the label.
- Required shows a visual `*` (hidden from assistive tech; the control's native `required` carries the meaning).
- React Native has no label element: `Label` renders `Text`, and the control still needs `accessibilityLabel`.
- Semantic tokens only (`--sb-text`, `--sb-muted`, `--sb-danger`).
