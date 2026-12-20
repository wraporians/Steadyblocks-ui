# Switch

Setting that takes effect immediately. Web: native `<input type="checkbox" role="switch">`; React Native: the platform `Switch` with token colours. Sizes: `sm`, `md` (default), `lg`. States: off, on, hover, focus-visible, disabled.

```tsx
import { Switch } from "@wrapcraft/react"; // or @wrapcraft/vue (v-model), @wrapcraft/react-native (checked/onCheckedChange)
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/form.css"; // web only

<Switch label="Email notifications" description="Applies immediately." />
```

- Use Switch when the change applies immediately; use Checkbox when the choice is submitted with a form.
- Space toggles (native behaviour); announced as on/off via `aria-checked`, not checked/unchecked.
- Label names the setting ("Email notifications"), never only On/Off.
- Thumb position plus track colour show state — never colour alone. The thumb transition is removed under `prefers-reduced-motion`.
- Disabled is not focusable or toggleable; focus ring is 2px `--wc-focus` on `:focus-visible`.
- React Native size scales the native Switch (platform size is fixed); track/thumb colours come from native tokens.
