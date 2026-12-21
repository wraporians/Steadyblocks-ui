# Alert

Message that announces what happened. Variants: `info` (default), `success`, `warning`, `danger`. States: info, success, warning, danger.

```tsx
import { Alert } from "@wrapcraft/react"; // or @wrapcraft/vue, @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/disclosure.css"; // web only

<Alert variant="danger" title="Payment failed" description="Your card was declined. Update it to keep your plan." />
```

Parts form: `Alert` + `AlertTitle` + `AlertDescription` from the same package root (slots in Vue, `Text` parts on React Native).

- Always pass a title naming what happened, plus a description with the detail and next step. Meaning reads in the text and the variant icon — never colour alone.
- `warning`/`danger` render `role="alert"` (assertive); `info`/`success` render `role="status"` (polite). Do not override the role to make routine messages interrupt.
- Render the alert when the message occurs so the live region announces it; a permanently mounted empty alert announces nothing useful.
- Alert is not focusable and has no keyboard behaviour; actions inside it keep their own tab order.
- React Native: `accessibilityRole="alert"` with an assertive live region for warning/danger, polite for info/success; the label combines title and description.
- Semantic tokens only (`--wc-accent`, `--wc-success`, `--wc-warning`, `--wc-danger`); forced colours respected.
