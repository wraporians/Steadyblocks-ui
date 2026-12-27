# Spinner

Loading indicator, sizes `sm`/`md`/`lg`. Web: `role="status"` with `label` (default `"Loading"` — name the actual task). React Native: `ActivityIndicator` with `accessibilityRole="progressbar"`, busy state and label.

```tsx
import { Spinner } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<Spinner label="Saving" />
```

- Hide it (`aria-hidden`, web) when adjacent text already announces loading.
- Inside a loading Button the spinner is already hidden; do not add a second status.
