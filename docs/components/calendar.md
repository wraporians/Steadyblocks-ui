# Calendar

Month grid date picker: `role="grid"` with roving tabindex, full keyboard model, ISO `yyyy-mm-dd` dates.

```tsx
import { Calendar } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model, v-model:month), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/advanced-inputs.css"; // web only

<Calendar label="Choose a delivery date" value={date} onValueChange={setDate}
  min="2026-12-01" max="2027-01-31" disabledDates={["2026-12-25"]} />
```

- Dates are ISO `yyyy-mm-dd` strings — a calendar day, not a timestamp, so no timezone shifting. Control with `value`/`onValueChange` (Vue `v-model`) or `defaultValue`; the visible month with `month`/`onMonthChange` (Vue `v-model:month`) or `defaultMonth`. `weekStartsOn` is `1` (Monday, default) or `0` (Sunday); `locale` localises month/weekday/full-date names via `Intl`.
- Web semantics: grid labelled by `label` + month, `columnheader` weekday names, `gridcell` with `aria-selected`, each day a real button labelled with the full date ("Monday, December 21, 2026"), today `aria-current="date"` plus a ring, selected carried by the gridcell `aria-selected` plus the "Selected: …" text below (React; no `aria-pressed` toggle semantics). Previous/next month are labelled buttons; the month heading announces politely.
- Keyboard: one Tab stop for the grid (roving tabindex); arrows move by day/week, Home/End to week ends, PageUp/PageDown by month (Shift for a year), Enter/Space selects. Moving past the edge changes the month and focus follows. Dates before `min`, after `max` or in `disabledDates` are unavailable: in React they stay focusable with `aria-disabled` and an ", unavailable" label so roving tabindex/arrows never land on a disabled button; they cannot be selected.
- Pair with a text summary/input showing the chosen date in words; Calendar is a picker, not a form field with an error state.
- React Native: ≥44dp day Pressables with selected/disabled state and full-date labels (today/selected named in the label), previous/next month Pressables, polite selected-date text. No grid keyboard model on native.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
