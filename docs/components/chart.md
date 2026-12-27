# Chart

Labelled figure with bar/column visual and a full data-table alternative — never colour-only, never hover-only values.

```tsx
import { Chart } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only

<Chart title="Signups by week" unit="signups" type="bar"
  data={[{ label: "Week 1", value: 42 }, { label: "Week 2", value: 67 }]} />
```

- `title` is required (figure name + table caption); `data=[{ label, value, description }]` with finite numbers, one series; `type` is `bar` (horizontal, default) or `column`; `unit` names the measure; `description` adds context; empty data renders `emptyText`.
- Web semantics: `figure` labelled by its `figcaption`, the bar visual is `aria-hidden` decoration, and a real table (caption, `scope="col"`/`scope="row"`, every label/value/notes in text) always renders below. A summary sentence names the highest and lowest points. No Tab stops are added; the table reads with table navigation.
- Do not remove or hide the table: it is the accessible alternative, not a fallback. For multiple series or time axes keep the table complete and say so in `description`.
- React Native: labelled View, bar Views beside a label/value text row per point, summary and data sentence as text. No SVG/canvas dependency.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`); forced colours respected.
