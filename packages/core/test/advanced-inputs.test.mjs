import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calendarSpec, addCalendarDays, addCalendarMonths, calendarClassName,
  calendarDateLabel, calendarKeyboardTarget, calendarMonthGrid,
  calendarMonthLabel, calendarMonthOf, calendarWeekdayNames, isCalendarDate,
  isCalendarDateDisabled,
  carouselSpec, carouselCanGoNext, carouselCanGoPrevious, carouselClassName,
  carouselIndex, carouselNextIndex, carouselPreviousIndex, carouselSlideLabel,
  sanitizeCarouselAutoPlay,
  comboboxSpec, comboboxClassName, comboboxNextIndex, comboboxStatusText,
  filterComboboxOptions,
  commandSpec, commandClassName, commandGroups, commandNextIndex,
  filterCommandItems,
  resizableSpec, resizePanels, resizableClassName, resizableDirections,
  resizableHandleLabel, resizableKeyboardDelta, resizableSizes,
  resizableValueText,
} from "../dist/index.js";

test("advanced-input specs carry agent rules with package-root imports", () => {
  for (const spec of [calendarSpec, carouselSpec, comboboxSpec, commandSpec, resizableSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
    assert.ok(spec.states.length >= 2, spec.name);
  }
  assert.ok(calendarSpec.aria.role.includes("grid"));
  assert.ok(carouselSpec.aria.role.includes("aria-roledescription=carousel"));
  assert.ok(comboboxSpec.aria.role.includes("listbox"));
  assert.ok(commandSpec.aria.role.includes("dialog"));
  assert.ok(resizableSpec.aria.value.includes("aria-valuenow"));
});

test("calendar grid, labels, constraints and keyboard targets", () => {
  const weeks = calendarMonthGrid("2026-12", 1);
  assert.equal(weeks.length, 6);
  assert.ok(weeks.every((week) => week.length === 7));
  // 1 Dec 2026 is a Tuesday, so a Monday-first grid starts 30 Nov.
  assert.equal(weeks[0][0].date, "2026-11-30");
  assert.equal(weeks[0][0].inMonth, false);
  assert.equal(weeks[0][1].date, "2026-12-01");
  assert.equal(calendarMonthGrid("2026-12", 0)[0][0].date, "2026-11-29");
  assert.equal(addCalendarMonths("2026-12", 1), "2027-01");
  assert.equal(addCalendarMonths("2026-01", -1), "2025-12");
  assert.equal(addCalendarDays("2026-12-31", 1), "2027-01-01");
  assert.equal(calendarMonthOf("2026-12-21"), "2026-12");
  assert.equal(isCalendarDate("2026-02-29"), false);
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(calendarMonthLabel("2026-12"), "December 2026");
  assert.match(calendarDateLabel("2026-12-21"), /December 21, 2026/);
  assert.deepEqual(calendarWeekdayNames(1).slice(0, 2), ["Mon", "Tue"]);
  assert.equal(isCalendarDateDisabled("2026-12-01", { min: "2026-12-02" }), true);
  assert.equal(isCalendarDateDisabled("2026-12-25", { disabledDates: ["2026-12-25"] }), true);
  assert.equal(isCalendarDateDisabled("2026-12-21", { min: "2026-12-01", max: "2026-12-31" }), false);
  assert.equal(calendarKeyboardTarget("2026-12-21", "ArrowRight"), "2026-12-22");
  assert.equal(calendarKeyboardTarget("2026-12-21", "ArrowUp"), "2026-12-14");
  assert.equal(calendarKeyboardTarget("2026-12-21", "Home"), "2026-12-21");
  assert.equal(calendarKeyboardTarget("2026-12-23", "End"), "2026-12-27");
  assert.equal(calendarKeyboardTarget("2026-01-31", "PageDown"), "2026-02-28");
  assert.equal(calendarKeyboardTarget("2026-12-21", "PageDown", true), "2027-12-21");
  assert.equal(calendarKeyboardTarget("2026-12-21", "x"), null);
  assert.equal(calendarClassName(), "sb-calendar");
});

test("carousel index, ends, labels and autoplay sanitising", () => {
  assert.equal(carouselIndex(5, 3), 2);
  assert.equal(carouselIndex(5, 3, true), 2);
  assert.equal(carouselIndex(-1, 3, true), 2);
  assert.equal(carouselNextIndex(2, 3), 2);
  assert.equal(carouselNextIndex(2, 3, true), 0);
  assert.equal(carouselPreviousIndex(0, 3), 0);
  assert.equal(carouselCanGoNext(2, 3), false);
  assert.equal(carouselCanGoNext(2, 3, true), true);
  assert.equal(carouselCanGoPrevious(0, 3), false);
  assert.equal(carouselSlideLabel(1, 5, "Alpha"), "Slide 2 of 5: Alpha");
  assert.equal(sanitizeCarouselAutoPlay(), 0);
  assert.equal(sanitizeCarouselAutoPlay(100), 3000);
  assert.equal(sanitizeCarouselAutoPlay(999999), 30000);
  assert.equal(carouselClassName(), "sb-carousel");
});

const options = [
  { value: "react", label: "React", group: "Web", keywords: ["ui"] },
  { value: "vue", label: "Vue", group: "Web", disabled: true },
  { value: "rn", label: "React Native", description: "Mobile apps" },
];

test("combobox filtering, highlight movement and status text", () => {
  assert.deepEqual(filterComboboxOptions(options, "react").map((o) => o.value),
    ["react", "rn"]);
  assert.deepEqual(filterComboboxOptions(options, "mobile").map((o) => o.value), ["rn"]);
  assert.deepEqual(filterComboboxOptions(options, "ui").map((o) => o.value), ["react"]);
  assert.equal(filterComboboxOptions(options, "").length, 3);
  assert.equal(comboboxNextIndex(options, 0, "ArrowDown"), 2);
  assert.equal(comboboxNextIndex(options, 2, "ArrowDown"), 0);
  assert.equal(comboboxNextIndex(options, -1, "End"), 2);
  assert.equal(comboboxStatusText(0), "No options match");
  assert.equal(comboboxStatusText(1), "1 option available");
  assert.equal(comboboxStatusText(3), "3 options available");
  assert.equal(comboboxClassName(), "sb-combobox");
});

test("command filtering, groups and highlight movement", () => {
  const items = [
    { id: "new", label: "Create project", group: "Actions", keywords: ["add"] },
    { id: "open", label: "Open project", group: "Actions", disabled: true },
    { id: "theme", label: "Toggle theme", group: "View" },
  ];
  assert.deepEqual(filterCommandItems(items, "add").map((i) => i.id), ["new"]);
  assert.deepEqual(commandGroups(items).map((g) => g.group), ["Actions", "View"]);
  assert.equal(commandNextIndex(items, 0, "ArrowDown"), 2);
  assert.equal(commandClassName(), "sb-command");
});

test("resizable sizes, pair resizing, keyboard deltas and labels", () => {
  const panels = [
    { id: "side", label: "Sidebar", defaultSize: 30, minSize: 15, maxSize: 60 },
    { id: "main", label: "Editor", defaultSize: 70 },
  ];
  assert.deepEqual(resizableSizes(panels), [30, 70]);
  assert.deepEqual(resizePanels(panels, [30, 70], 0, 10), [40, 60]);
  assert.deepEqual(resizePanels(panels, [30, 70], 0, -100), [15, 85]);
  assert.deepEqual(resizePanels(panels, [30, 70], 0, 100), [60, 40]);
  assert.deepEqual(resizePanels(panels, [30, 70], 5, 10), [30, 70]);
  assert.deepEqual([...resizableDirections], ["horizontal", "vertical"]);
  assert.equal(resizableKeyboardDelta("ArrowRight"), 2);
  assert.equal(resizableKeyboardDelta("ArrowLeft"), -2);
  assert.equal(resizableKeyboardDelta("ArrowDown", "vertical"), 2);
  assert.equal(resizableKeyboardDelta("ArrowRight", "vertical"), null);
  assert.equal(resizableKeyboardDelta("PageDown"), 10);
  assert.equal(resizableKeyboardDelta("Home"), "min");
  assert.equal(resizableHandleLabel(panels[0]), "Resize Sidebar");
  assert.equal(resizableValueText(panels[0], 30.4), "Sidebar size 30 percent");
  assert.equal(resizableClassName(), "sb-resizable sb-resizable--horizontal");
});
