# InputOTP

One-time verification code as **one** native input over segmented display boxes — never one input per digit. Length defaults to 6 (clamped 4–10). States: default, focus-visible, disabled, invalid, required, complete.

```tsx
import { InputOTP } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model + @complete), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form-advanced.css"; // web only

<InputOTP label="Verification code" description="Enter the 6-digit code we sent you."
  value={code} onValueChange={setCode} onComplete={verify} required />
```

- Single accessible input: `autocomplete="one-time-code"`, `inputMode="numeric"`, `pattern="[0-9]*"`, visible label associated with it (fallback `aria-label="Verification code"` when no label is passed — pass a label anyway).
- The segment boxes are `aria-hidden` display only; assistive tech reads the one input value. The active segment highlights while focused; the focus ring wraps the segments.
- Paste fills the whole code at once (`"123 456"` and `"123-456"` both sanitise to digits); SMS autofill works through `one-time-code`. Typing/deleting behave like a normal text input; focus never auto-advances and is never trapped.
- Controlled (`value`/`onValueChange`, Vue `v-model`) or uncontrolled (`defaultValue`); `onComplete`/`@complete` fires when the code first reaches full length. Non-digits are stripped — validate the sanitised value.
- `description`/`error` wire `aria-describedby`; error sets `aria-invalid` and `role="alert"`.
- React Native: one `TextInput` (`keyboardType="number-pad"`, `textContentType="oneTimeCode"`, `autoComplete="sms-otp"`) over accessibility-hidden segments (44×52dp each); paste/autofill fill all segments.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
