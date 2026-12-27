import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dropdownMenuSpec, dropdownMenuClassName, dropdownMenuContentClassName,
  dropdownMenuItemClassName, dropdownMenuNextIndex, dropdownMenuTypeaheadIndex,
  selectSpec, selectClassName, selectSizes, selectOptionIssues, selectNextIndex,
  selectSelectedOption, selectTriggerText,
  tableSpec, tableClassName, tableSizes, tableAriaSort, tableNextSortDirection,
  paginationSpec, paginationClassName, paginationSizes, paginationRange,
  paginationTotalPages, clampPaginationPage, paginationPageLabel,
  scrollAreaSpec, scrollAreaClassName, scrollAreaOrientations, scrollAreaOverflow,
} from "../dist/index.js";

test("data specs carry agent rules with package-root imports", () => {
  for (const spec of [dropdownMenuSpec, selectSpec, tableSpec, paginationSpec, scrollAreaSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
  }
  assert.ok(dropdownMenuSpec.aria.role.includes("menuitem"));
  assert.ok(selectSpec.aria["aria-activedescendant"].includes("highlighted"));
  assert.ok(tableSpec.aria["aria-sort"].includes("ascending"));
  assert.ok(paginationSpec.aria["aria-current"].includes("page"));
  assert.ok(scrollAreaSpec.aria.role.includes("region"));
});

test("dropdown menu navigation skips disabled, wraps, type-ahead matches", () => {
  const items = [
    { label: "Rename" }, { label: "Duplicate", disabled: true },
    { label: "Archive" }, { label: "Delete" },
  ];
  assert.equal(dropdownMenuClassName(), "sb-dropdown-menu");
  assert.ok(dropdownMenuContentClassName("end").includes("--end"));
  assert.ok(dropdownMenuItemClassName("destructive").includes("--destructive"));
  assert.equal(dropdownMenuNextIndex(items, 0, "ArrowDown"), 2);
  assert.equal(dropdownMenuNextIndex(items, 3, "ArrowDown"), 0);
  assert.equal(dropdownMenuNextIndex(items, 0, "ArrowUp"), 3);
  assert.equal(dropdownMenuNextIndex(items, 2, "Home"), 0);
  assert.equal(dropdownMenuNextIndex(items, 0, "End"), 3);
  assert.equal(dropdownMenuNextIndex([{ disabled: true }], -1, "ArrowDown"), -1);
  assert.equal(dropdownMenuTypeaheadIndex(items, 0, "de"), 3);
  assert.equal(dropdownMenuTypeaheadIndex(items, 0, "du"), 0);
});

test("select options, navigation and trigger text", () => {
  const options = [
    { value: "in", label: "India" },
    { value: "sg", label: "Singapore", disabled: true },
    { value: "us", label: "United States" },
  ];
  assert.deepEqual([...selectSizes], ["sm", "md", "lg"]);
  assert.equal(selectClassName("lg"), "sb-select sb-select--lg");
  assert.deepEqual(selectOptionIssues(options), []);
  assert.ok(selectOptionIssues([]).length === 1);
  assert.ok(selectOptionIssues([{ value: "in", label: " " }])[0].includes("blank label"));
  assert.ok(selectOptionIssues([
    { value: "in", label: "India" }, { value: "in", label: "Again" },
  ])[0].includes("Duplicate"));
  assert.equal(selectNextIndex(options, 0, "ArrowDown"), 2);
  assert.equal(selectNextIndex(options, 2, "ArrowDown"), 0);
  assert.equal(selectSelectedOption(options, "us")?.label, "United States");
  assert.equal(selectTriggerText(options, "in"), "India");
  assert.equal(selectTriggerText(options, "", "Choose"), "Choose");
});

test("table sizes, aria-sort and sort cycle", () => {
  assert.deepEqual([...tableSizes], ["sm", "md", "lg"]);
  assert.equal(tableClassName(), "sb-table sb-table--md");
  assert.ok(tableClassName("sm", true).includes("sb-table--striped"));
  assert.equal(tableAriaSort("ascending"), "ascending");
  assert.equal(tableAriaSort("none"), undefined);
  assert.equal(tableAriaSort(undefined), undefined);
  assert.equal(tableNextSortDirection(undefined), "ascending");
  assert.equal(tableNextSortDirection("ascending"), "descending");
  assert.equal(tableNextSortDirection("descending"), "none");
});

test("pagination range collapses gaps and clamps pages", () => {
  assert.deepEqual([...paginationSizes], ["sm", "md", "lg"]);
  assert.equal(paginationClassName(), "sb-pagination sb-pagination--md");
  assert.deepEqual(paginationRange(1, 5), [1, 2, "ellipsis", 5]);
  assert.deepEqual(paginationRange(5, 10), [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  assert.deepEqual(paginationRange(10, 10), [1, "ellipsis", 9, 10]);
  assert.deepEqual(paginationRange(2, 3), [1, 2, 3]);
  assert.deepEqual(paginationRange(99, 4), [1, "ellipsis", 3, 4]);
  assert.equal(paginationTotalPages(0), 1);
  assert.equal(paginationTotalPages(Number.NaN), 1);
  assert.equal(clampPaginationPage(0, 9), 1);
  assert.equal(paginationPageLabel(3), "Page 3");
  assert.equal(paginationPageLabel(3, true), "Current page, page 3");
});

test("scroll area orientations and overflow", () => {
  assert.deepEqual([...scrollAreaOrientations], ["vertical", "horizontal", "both"]);
  assert.equal(scrollAreaClassName(), "sb-scroll-area sb-scroll-area--vertical");
  assert.deepEqual(scrollAreaOverflow("vertical"), { overflowX: "hidden", overflowY: "auto" });
  assert.deepEqual(scrollAreaOverflow("horizontal"), { overflowX: "auto", overflowY: "hidden" });
  assert.deepEqual(scrollAreaOverflow("both"), { overflowX: "auto", overflowY: "auto" });
});
