# Toggle

Pressed/unpressed command button. Variants: `default`, `outline`, `ghost`. Sizes: `sm`, `md` (default), `lg`. States: pressed, unpressed, hover, focus-visible, disabled.

```tsx
import { Toggle } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native (pressed/onPressedChange)
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/disclosure.css"; // web only

<Toggle defaultPressed>Bold</Toggle>
```

- Use Toggle for a pressed/unpressed command (Bold, Mute, Favourite); use Switch for a setting that applies immediately, Checkbox when the choice is submitted with a form.
- Web: native `<button>` with `aria-pressed`; Enter/Space toggles. Control with `pressed`/`onPressedChange` (React/RN) or `v-model` (Vue), or `defaultPressed` uncontrolled.
- Always give a visible label, or `aria-label`/`accessibilityLabel` for icon-only toggles.
- Pressed state is fill + weight + `aria-pressed` — never colour alone. Disabled toggles are not focusable or toggleable; focus ring is 2px `--sb-focus` on `:focus-visible`.
- React Native: `Pressable` with `accessibilityState={{ selected, disabled }}`; sm is 36dp visually with hitSlop lifting the target to 44dp.
- Semantic tokens only; forced colours respected, transitions removed under `prefers-reduced-motion`.
