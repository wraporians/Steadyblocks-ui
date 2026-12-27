import { h, ref } from "vue";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious,
} from "../src/index.js";
import { paginationRange } from "@steadyblocks/core";
function pager(page: number, total: number, onPageChange?: (page: number) => void) {
  return h(Pagination, { "aria-label": "Results pages" }, () => [
    h(PaginationContent, null, () => [
      h(PaginationItem, null, () => [
        h(PaginationPrevious, { page, totalPages: total, onPageChange }),
      ]),
      ...paginationRange(page, total).map((item, index) =>
        h(PaginationItem, { key: index }, () => [
          item === "ellipsis"
            ? h(PaginationEllipsis)
            : h(PaginationLink, { page: item, current: item === page, onPageChange }),
        ])),
      h(PaginationItem, null, () => [
        h(PaginationNext, { page, totalPages: total, onPageChange }),
      ]),
    ]),
  ]);
}
export default { title: "Components/Pagination", component: Pagination };
export const Default = () => pager(5, 10);
export const FirstPage = () => pager(1, 10);
export const LastPage = () => pager(10, 10);
export const Controlled = () => {
  const page = ref(3);
  return () => h("div", null, [
    pager(page.value, 12, (next) => { page.value = next; }),
    h("p", null, `Page ${page.value} of 12`),
  ]);
};
