import { defineComponent, h, ref } from "vue";
import { DataTable } from "../src/index.js";
export default { title: "Components/DataTable", component: DataTable };
const columns = [
  { key: "name", label: "Name", sortable: true },
  { key: "stars", label: "Stars", sortable: true, align: "end" as const },
  { key: "status", label: "Status" },
];
const rows = Array.from({ length: 14 }, (_, i) => ({
  id: `p${i}`,
  cells: { name: `Project ${String.fromCharCode(65 + i)}`, stars: (i * 37) % 100, status: i % 3 ? "Active" : "Paused" },
}));
export const SortableSelectable = () => defineComponent({
  setup() {
    const selected = ref<string[]>(["p1"]);
    return () => h("div", null, [
      h(DataTable, {
        label: "Projects", columns, rows, searchable: true, selectable: true,
        pageSize: 5, selectedIds: selected.value,
        "onUpdate:selectedIds": (next: string[]) => { selected.value = next; },
        defaultSort: { key: "stars", direction: "descending" },
      }),
      h("p", null, `Selected: ${selected.value.join(", ") || "(none)"} — headers carry aria-sort.`),
    ]);
  },
});
export const Empty = () => h(DataTable, { label: "Projects", columns, rows: [], searchable: true });
