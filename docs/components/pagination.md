# Pagination

Labelled nav of page controls with first/last/current pages and ellipses. Sizes: `sm`, `md` (default), `lg`. States: default, hover, focus-visible, current, disabled.

```tsx
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@steadyblocks/react"; // or @steadyblocks/vue (@page-change), @steadyblocks/react-native
import { paginationRange } from "@steadyblocks/core";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/data.css"; // web only

<Pagination aria-label="Results pages">
  <PaginationContent>
    <PaginationItem><PaginationPrevious page={page} totalPages={total} onPageChange={setPage} /></PaginationItem>
    {paginationRange(page, total).map((item, i) => (
      <PaginationItem key={i}>{item === "ellipsis"
        ? <PaginationEllipsis />
        : <PaginationLink page={item} current={item === page} onPageChange={setPage} />}</PaginationItem>
    ))}
    <PaginationItem><PaginationNext page={page} totalPages={total} onPageChange={setPage} /></PaginationItem>
  </PaginationContent>
</Pagination>
```

- Build items from `paginationRange(page, totalPages)` (core helper) so first/last/current and ellipses stay consistent; pages are clamped into range.
- Exactly one item is `current` (`aria-current="page"`, accent fill plus weight — never colour alone); previous/next disable at the ends instead of disappearing. Ellipsis is `aria-hidden` decoration.
- Controlled by the app: `page`/`totalPages` plus `onPageChange` (Vue `@page-change`), or `href` links when pages have URLs — never both on one control.
- Label the nav when a page has more than one pagination (e.g. "Search results pages"); page controls announce "Page N" / "Current page, page N".
- Changing pages never moves or traps focus; the new content is announced by the page itself.
- React Native: ≥44dp Pressable controls (sm via hitSlop) with selected/disabled state; `href` is web parity only, navigation stays the app's job.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
