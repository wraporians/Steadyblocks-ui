# DatePicker

Form field for one date: visible label, native date input, and a Calendar popover enhancement.

```tsx
import { DatePicker } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only
import "@steadyblocks/tokens/advanced-inputs.css"; // Calendar panel styles, web only

<DatePicker label="Delivery date" value={date} onValueChange={setDate}
  min="2026-12-01" max="2027-01-31" disabledDates={["2026-12-25"]} required />
```

- `label` is required and visible. Controlled (`value`/`onValueChange`, Vue `v-model`) or uncontrolled (`defaultValue`); values are ISO `yyyy-mm-dd` strings — a calendar day, not a timestamp. `min`/`max`/`disabledDates` constrain both routes; `name` submits with forms on web; `locale`/`weekStartsOn` pass to the Calendar panel.
- Web semantics: the native `<input type="date">` is the primary control (platform picker and typing always work — the popover is never the only route). The Calendar toggle is a button with `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`; Escape closes and focus returns to the toggle; choosing a day closes the panel. `description`/`error` wire `aria-describedby`, invalid sets `aria-invalid` with `role="alert"` text naming the constraint (built-in messages for out-of-range/unavailable dates, `error` overrides). The chosen date is shown in words below the field.
- Use DatePicker for a form field with label/error/required; use Calendar alone for an inline always-visible picker.
- React Native: labelled `yyyy-mm-dd` TextInput plus a toggle revealing the Calendar ≥44dp day Pressables; no native date-picker dependency is bundled. Error text announces assertively.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
