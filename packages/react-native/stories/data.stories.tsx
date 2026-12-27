import { useState } from "react";
import { Text, View } from "react-native";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger, Pagination, PaginationContent,
  PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext,
  PaginationPrevious, ScrollArea, Select, Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow, SteadyblocksProvider,
} from "../src/index.js";
import { paginationRange } from "@steadyblocks/core";

const countries = [
  { value: "in", label: "India", group: "Asia" },
  { value: "sg", label: "Singapore", group: "Asia", disabled: true },
  { value: "us", label: "United States", group: "Americas" },
];
const rows = [
  { name: "Steadyblocks", status: "Active" },
  { name: "Orbit Forge", status: "Paused" },
];

export default { title: "Components/Data" };
export const All = () => {
  const [country, setCountry] = useState("in");
  const [page, setPage] = useState(5);
  const [last, setLast] = useState("none");
  return (
    <SteadyblocksProvider>
      <View style={{ padding: 16, gap: 16 }}>
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent title="Project actions">
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setLast("Rename")}>Rename</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive (locked)</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setLast("Delete")}>
              Delete project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Select label="Country" options={countries} value={country}
          onValueChange={setCountry} required />
        <Table caption="Projects" striped>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={row.name} selected={index === 0}>
                <TableCell>{index === 0 ? "✓ " : ""}{row.name}</TableCell>
                <TableCell>{row.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination aria-label="Results pages">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious page={page} totalPages={10} onPageChange={setPage} />
            </PaginationItem>
            {paginationRange(page, 10).map((item, index) => (
              <PaginationItem key={index}>
                {item === "ellipsis"
                  ? <PaginationEllipsis />
                  : <PaginationLink page={item} current={item === page}
                      onPageChange={setPage} />}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext page={page} totalPages={10} onPageChange={setPage} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <ScrollArea label="Release notes" maxHeight={160}>
          {Array.from({ length: 8 }, (_, i) => (
            <Text key={i}>Release note {i + 1}: batch progress and fixes.</Text>
          ))}
        </ScrollArea>
        <Text>Country {country} · Page {page} · Last action {last}</Text>
      </View>
    </SteadyblocksProvider>
  );
};
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <DropdownMenu disabled>
        <DropdownMenuTrigger>Actions (disabled)</DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <Select label="Country" placeholder="Choose a country" options={countries}
        error="Choose a country to continue." required />
      <Select label="Country (disabled)" options={countries} defaultValue="in" disabled />
      <Table caption="Projects">
        <TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>No projects yet.</TableCell></TableRow></TableBody>
      </Table>
      <ScrollArea label="Gallery" orientation="horizontal" maxHeight={120}>
        <Text>Horizontal scroll content with several cards in a row.</Text>
      </ScrollArea>
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Select label="Country" options={countries} defaultValue="us" />
      <Pagination aria-label="Dark pages">
        <PaginationContent>
          <PaginationItem><PaginationLink page={1} /></PaginationItem>
          <PaginationItem><PaginationLink page={2} current /></PaginationItem>
          <PaginationItem><PaginationNext page={2} totalPages={4} /></PaginationItem>
        </PaginationContent>
      </Pagination>
    </View>
  </SteadyblocksProvider>
);
