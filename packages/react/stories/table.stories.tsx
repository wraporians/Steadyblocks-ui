import { useState } from "react";
import {
  Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "../src/index.js";
import type { TableSortDirection } from "@steadyblocks/core";
const rows = [
  { name: "Steadyblocks", status: "Active", owner: "Suraj" },
  { name: "Orbit Forge", status: "Paused", owner: "Suraj" },
  { name: "Asphalt Rivals", status: "Prototype", owner: "Suraj" },
];
export default { title: "Components/Table", component: Table };
export const Default = () => (
  <Table caption="Projects">
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead><TableHead>Owner</TableHead></TableRow></TableHeader>
    <TableBody>
      {rows.map((row) => (
        <TableRow key={row.name}><TableCell>{row.name}</TableCell><TableCell>{row.status}</TableCell><TableCell>{row.owner}</TableCell></TableRow>
      ))}
    </TableBody>
    <TableFooter><TableRow><TableCell>{rows.length} projects</TableCell><TableCell /><TableCell /></TableRow></TableFooter>
  </Table>
);
export const StripedSelected = () => (
  <Table caption="Projects (striped, one selected)" striped>
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
    <TableBody>
      {rows.map((row, index) => (
        <TableRow key={row.name} selected={index === 0}>
          <TableCell>{index === 0 ? "✓ " : ""}{row.name}</TableCell><TableCell>{row.status}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16 }}>
    {(["sm", "md", "lg"] as const).map((size) => (
      <Table key={size} caption={`Density ${size}`} size={size}>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>Steadyblocks</TableCell><TableCell>Active</TableCell></TableRow></TableBody>
      </Table>
    ))}
  </div>
);
export const Sortable = () => {
  const [direction, setDirection] = useState<TableSortDirection>("ascending");
  const sorted = [...rows].sort((a, b) =>
    direction === "descending" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));
  return (
    <Table caption="Projects sorted by name">
      <TableHeader><TableRow>
        <TableHead sortDirection={direction} onSortChange={setDirection}>Name</TableHead>
        <TableHead>Status</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        {sorted.map((row) => (
          <TableRow key={row.name}><TableCell>{row.name}</TableCell><TableCell>{row.status}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
export const Empty = () => (
  <Table caption="Projects">
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
    <TableBody><TableRow><TableCell colSpan={2} className="sb-table__empty">No projects yet.</TableCell></TableRow></TableBody>
  </Table>
);
