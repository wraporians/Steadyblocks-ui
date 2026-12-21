# InputGroup

An input with start/end addons (currency, unit, search glyph) as one labelled group. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, disabled, readonly, invalid, required.

```tsx
import { InputGroup } from "@wrapcraft/react"; // or @wrapcraft/vue (v-model), @wrapcraft/react-native
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/form-advanced.css"; // web only

<InputGroup label="Price" prefix="$" prefixLabel="US dollars" suffix="USD"
  inputMode="decimal" placeholder="0.00" required />
```

- The group is `role="group"` labelled by the visible label (`aria-labelledby`); the native input keeps its own accessible name from that label. An addon symbol is never the label.
- Decorative addons are `aria-hidden`. A meaningful addon passes `prefixLabel`/`suffixLabel` (e.g. `prefix="$" prefixLabel="US dollars"`), wired to the input via `aria-describedby` as visually-hidden text. Interactive addons must be real buttons with their own label.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`. Clicking a decorative addon focuses the input. Tab reaches the input only; focus is never trapped.
- Built-in native input by default (all input props pass through); or render one custom input as the child and InputGroup clones it with id/describedby/invalid/required/disabled wired.
- React Native: `TextInput` in a bordered row; decorative addons are hidden from VoiceOver/TalkBack (`accessibilityElementsHidden`), labelled addons feed the input's `accessibilityHint`. Addon/input rows are ≥44dp at md/lg.
- Semantic tokens only (`--wc-surface`, `--wc-surface-raised`, `--wc-text`, `--wc-muted`, `--wc-border`, `--wc-focus`); forced colours and reduced motion respected.
