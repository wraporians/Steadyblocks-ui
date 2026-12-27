# DataTable

Data-driven native table: sortable `aria-sort` headers, checkbox selection, optional filter and pagination.

```tsx
import { DataTable } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:sort/selected-ids/page), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only

<DataTable label="Projects" searchable selectable pageSize={10}
  columns={[{ key: "name", label: "Name", sortable: true }, { key: "stars", label: "Stars", sortable: true, align: "end" }]}
  rows={[{ id: "a", cells: { name: "Alpha", stars: 42 } }]} />
```

- `label` is the required caption; `columns=[{ key, label, sortable, align }]`, `rows=[{ id, cells: { key: string|number }, keywords }]` (keywords only feed the filter). Cell values are text/numbers — rich cell content belongs in Table.
- Controlled (`sort`/`onSortChange`, `selectedIds`/`onSelectionChange`, `page`/`onPageChange`; Vue `v-model:sort`, `v-model:selected-ids`, `v-model:page`) or uncontrolled (`defaultSort`, `defaultSelectedIds`, `defaultPage`). Sorting/filtering/pagination are client-side over the rows given; for server data sort before passing rows and keep `aria-sort` truthful via the `sort` prop.
- Web semantics: native table, `scope="col"` headers, sortable header buttons toggle ascending/descending with `aria-sort` on the sorted `th` only; row checkboxes labelled "Select row <first cell>", header checkbox selects the visible page (indeterminate when partial), selected rows carry a Selected text cue; filter is a labelled search input (`filterLabel`); counts announce politely; previous/next disable at the ends with "Page n of m"; no matches renders `emptyText`, never a blank table.
- React Native: header/row Views in a horizontal ScrollView, sort and pagination Pressables ≥44dp (sort state named in the label), checkbox-role selection Pressables with checked state and Selected text.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
