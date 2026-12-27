import { useState } from "react";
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
export const SortableSelectable = () => {
  const [selected, setSelected] = useState<string[]>(["p1"]);
  return (
    <div>
      <DataTable label="Projects" columns={columns} rows={rows} searchable selectable
        pageSize={5} selectedIds={selected} onSelectionChange={setSelected}
        defaultSort={{ key: "stars", direction: "descending" }} />
      <p>Selected: {selected.join(", ") || "(none)"} — headers carry aria-sort.</p>
    </div>
  );
};
export const Empty = () => <DataTable label="Projects" columns={columns} rows={[]} searchable />;
