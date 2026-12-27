# Progress

Determinate (`value`/`max`, clamped) or indeterminate (omit `value`). `label` is required — it names what is progressing.

```tsx
import { Progress } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<Progress label="Upload progress" value={40} />
<Progress label="Loading projects" />
```

- Web: `role="progressbar"` with `aria-valuemin/max/now/text`; indeterminate omits `aria-valuenow`.
- React Native: `accessibilityRole="progressbar"` with `accessibilityValue`.
- Never fake a percentage when progress cannot be measured.
