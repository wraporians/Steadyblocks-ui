import { useState } from "react";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious,
} from "../src/index.js";
import { paginationRange } from "@steadyblocks/core";
function Pager({ page, total, onPageChange }: {
  page: number; total: number; onPageChange?: (page: number) => void;
}) {
  return (
    <Pagination aria-label="Results pages">
      <PaginationContent>
        <PaginationItem><PaginationPrevious page={page} totalPages={total} onPageChange={onPageChange} /></PaginationItem>
        {paginationRange(page, total).map((item, index) => (
          <PaginationItem key={index}>
            {item === "ellipsis"
              ? <PaginationEllipsis />
              : <PaginationLink page={item} current={item === page} onPageChange={onPageChange} />}
          </PaginationItem>
        ))}
        <PaginationItem><PaginationNext page={page} totalPages={total} onPageChange={onPageChange} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
export default { title: "Components/Pagination", component: Pagination };
export const Default = () => <Pager page={5} total={10} />;
export const FirstPage = () => <Pager page={1} total={10} />;
export const LastPage = () => <Pager page={10} total={10} />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16 }}>
    {(["sm", "md", "lg"] as const).map((size) => (
      <Pagination key={size} size={size} aria-label={`Pages ${size}`}>
        <PaginationContent>
          <PaginationItem><PaginationPrevious page={2} totalPages={4} /></PaginationItem>
          <PaginationItem><PaginationLink page={1} /></PaginationItem>
          <PaginationItem><PaginationLink page={2} current /></PaginationItem>
          <PaginationItem><PaginationNext page={2} totalPages={4} /></PaginationItem>
        </PaginationContent>
      </Pagination>
    ))}
  </div>
);
export const Controlled = () => {
  const [page, setPage] = useState(3);
  return (
    <div>
      <Pager page={page} total={12} onPageChange={setPage} />
      <p>Page {page} of 12</p>
    </div>
  );
};
