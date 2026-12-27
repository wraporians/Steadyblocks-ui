# Slider

Adjust a value in a range with the native `input[type="range"]` on web — arrows, Home/End and PageUp/PageDown come from the platform. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, disabled, invalid.

```tsx
import { Slider } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form-advanced.css"; // web only

<Slider label="Volume" unit="%" min={0} max={100} step={5}
  value={volume} onValueChange={setVolume} />
```

- Visible label naming what is being adjusted, with the current value shown as text next to it (`showValue`, default on). Pass `unit` or `valueText` so `aria-valuetext` announces meaning ("40%"), not a bare number.
- `min`/`max`/`step` define the real range; values are clamped and snapped to step (core helpers `sliderRange`/`clampSliderValue`/`sliderPercent`). Controlled (`value`/`onValueChange`, Vue `v-model`) or uncontrolled (`defaultValue`).
- Tab reaches, Shift+Tab leaves; focus is never trapped. The focus ring is visible on the track/thumb; disabled sliders are inert and not focusable.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`.
- Use Slider for approximate values in a range; Input/NativeSelect when the exact number must be typed or chosen.
- React Native: no bundled native slider, so the adapter is an `accessibilityRole="adjustable"` Pressable (≥44dp) with `accessibilityValue` (min/max/now/text), VoiceOver/TalkBack increment/decrement actions stepping by `step`, and tap-on-track to jump. Disabled exposes no actions.
- Semantic tokens only (`--sb-accent`, `--sb-border`, `--sb-surface-raised`, `--sb-focus`); forced colours and reduced motion respected.
