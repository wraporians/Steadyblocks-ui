# Table

Tabular data with native table semantics on web, a caption naming the data, and sortable headers. Sizes (density): `sm`, `md` (default), `lg`. States: default, hover, selected, sorted-ascending, sorted-descending, empty.

```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@steadyblocks/react"; // or @steadyblocks/vue (@sort-change), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/data.css"; // web only

<Table caption="Projects" striped>
  <TableHeader><TableRow>
    <TableHead sortDirection={direction} onSortChange={setDirection}>Name</TableHead>
    <TableHead>Status</TableHead>
  </TableRow></TableHeader>
  <TableBody>
    <TableRow selected><TableCell>✓ Steadyblocks</TableCell><TableCell>Active</TableCell></TableRow>
  </TableBody>
</Table>
```

- Use Table only for row/column data; lists or Card grids fit non-tabular content. Always pass `caption` (or `TableCaption`) and `scope="col"` headers (the default).
- Sortable headers are real buttons cycling ascending → descending → unsorted (`tableNextSortDirection`), with `aria-sort` on the sorted column and the state in the button label. Sorting the data stays the app's job.
- Selected rows use `selected` plus a text cue (✓), never colour alone; `striped` is a reading aid only. Empty/loading states are rows saying so in text.
- Wide tables scroll horizontally inside the wrapper region; the table itself is not a tab stop and interactive cells keep reading order.
- React Native: row/cell Views in a horizontal ScrollView, caption as header text, selected state and sort buttons as ≥44dp Pressables.
- Semantic tokens only (`--sb-surface`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours respected.
