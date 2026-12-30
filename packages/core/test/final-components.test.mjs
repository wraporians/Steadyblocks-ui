import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chartSpec, chartBarPercent, chartClassName, chartMaxValue, chartSummaryText,
  chartTypes,
  codeBlockSpec, codeBlockClassName, codeBlockCopyLabel,
  codeBlockLanguageLabel, codeBlockLines,
  dataTableSpec, dataTableClassName, dataTableNextSort, dataTablePageCount,
  dataTablePageRows, dataTableStatusText, filterDataTableRows,
  sortDataTableRows, toggleDataTableSelection,
  datePickerSpec, datePickerClassName, datePickerError, datePickerValueText,
  questionnaireSpec, clampQuestionnaireStep, isQuestionAnswered,
  questionnaireClassName, questionnaireProgress, questionnaireQuestionError,
  questionnaireQuestionTypes, questionnaireStepText, toggleQuestionnaireOption,
  sidebarSpec, sidebarClassName, sidebarCurrentItem, sidebarItemInitial, sidebarItemLabel,
  sidebarItems, sidebarToggleLabel,
} from "../dist/index.js";

test("final-component specs carry agent rules with package-root imports", () => {
  for (const spec of [chartSpec, codeBlockSpec, dataTableSpec, datePickerSpec,
    questionnaireSpec, sidebarSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
    assert.ok(spec.states.length >= 2, spec.name);
  }
  assert.ok(chartSpec.aria.alternative.includes("data table"));
  assert.ok(codeBlockSpec.aria.copy.includes("live region"));
  assert.ok(dataTableSpec.aria.role.includes("aria-sort"));
  assert.ok(datePickerSpec.aria.role.includes("native date input"));
  assert.ok(questionnaireSpec.aria.role.includes("fieldset"));
  assert.ok(sidebarSpec.aria.current.includes("aria-current=page"));
});

test("chart scaling, summary and class names", () => {
  const data = [
    { label: "Week 1", value: 42 },
    { label: "Week 2", value: 67 },
    { label: "Week 3", value: -10 },
  ];
  assert.deepEqual([...chartTypes], ["bar", "column"]);
  assert.equal(chartMaxValue(data), 67);
  assert.equal(chartMaxValue([]), 1);
  assert.equal(chartBarPercent(67, 67), 100);
  assert.equal(chartBarPercent(-10, 67), 14.9);
  assert.equal(chartBarPercent(Number.NaN, 67), 0);
  assert.match(chartSummaryText(data, "signups"), /Highest: Week 2: 67 signups/);
  assert.match(chartSummaryText(data, "signups"), /Lowest: Week 3: -10 signups/);
  assert.equal(chartSummaryText([]), "No data to chart.");
  assert.equal(chartClassName(), "sb-chart sb-chart--bar");
  assert.equal(chartClassName("column"), "sb-chart sb-chart--column");
});

test("code-block language labels, lines and copy label", () => {
  assert.equal(codeBlockLanguageLabel("ts"), "TypeScript");
  assert.equal(codeBlockLanguageLabel("tsx"), "TypeScript (TSX)");
  assert.equal(codeBlockLanguageLabel(), "Plain text");
  assert.equal(codeBlockLanguageLabel("rust"), "Rust");
  assert.deepEqual(codeBlockLines("a\nb\n"), ["a", "b"]);
  assert.equal(codeBlockCopyLabel("install.ts", "ts"), "Copy code: install.ts");
  assert.equal(codeBlockCopyLabel(undefined, "sh"), "Copy Shell code");
  assert.equal(codeBlockClassName(), "sb-code-block");
});

const rows = [
  { id: "a", cells: { name: "Alpha", stars: 42 }, keywords: "launch" },
  { id: "b", cells: { name: "Beta", stars: 67 } },
  { id: "c", cells: { name: "Gamma", stars: 12 } },
];

test("data-table sort, filter, pagination, selection, status", () => {
  assert.deepEqual(dataTableNextSort(undefined, "name"),
    { key: "name", direction: "ascending" });
  assert.deepEqual(dataTableNextSort({ key: "name", direction: "ascending" }, "name"),
    { key: "name", direction: "descending" });
  assert.deepEqual(
    sortDataTableRows(rows, { key: "stars", direction: "descending" })
      .map((r) => r.id),
    ["b", "a", "c"]);
  assert.deepEqual(
    sortDataTableRows(rows, { key: "name", direction: "ascending" })
      .map((r) => r.id),
    ["a", "b", "c"]);
  assert.deepEqual(filterDataTableRows(rows, "launch").map((r) => r.id), ["a"]);
  assert.equal(filterDataTableRows(rows, "").length, 3);
  assert.equal(dataTablePageCount(14, 5), 3);
  assert.deepEqual(dataTablePageRows(rows, 9, 2).map((r) => r.id), ["c"]);
  assert.deepEqual(toggleDataTableSelection(["a"], "b"), ["a", "b"]);
  assert.deepEqual(toggleDataTableSelection(["a", "b"], "a"), ["b"]);
  assert.equal(dataTableStatusText(2, 3, 1), "2 of 3 rows, 1 selected");
  assert.equal(dataTableClassName(), "sb-data-table");
});

test("date-picker validation and value text", () => {
  assert.equal(datePickerError(""), null);
  assert.equal(datePickerError("2026-12-21", { min: "2026-12-01" }), null);
  assert.match(datePickerError("21/12/2026"), /yyyy-mm-dd/);
  assert.match(datePickerError("2026-11-30", { min: "2026-12-01" }), /on or after/);
  assert.match(datePickerError("2027-02-01", { max: "2027-01-31" }), /on or before/);
  assert.match(
    datePickerError("2026-12-25", { disabledDates: ["2026-12-25"] }),
    /not available/);
  assert.match(datePickerValueText("2026-12-21"), /December 21, 2026/);
  assert.equal(datePickerValueText(""), "No date chosen");
  assert.equal(datePickerClassName(), "sb-date-picker");
});

test("questionnaire progress, validation, steps and toggling", () => {
  const questions = [
    { id: "role", label: "Your role?", type: "single", required: true,
      options: [{ value: "dev", label: "Developer" }] },
    { id: "tools", label: "Tools", type: "multiple",
      options: [{ value: "react", label: "React" }] },
    { id: "notes", label: "Notes", type: "text" },
  ];
  assert.deepEqual([...questionnaireQuestionTypes], ["single", "multiple", "text"]);
  assert.equal(isQuestionAnswered(questions[0], { role: "dev" }), true);
  assert.equal(isQuestionAnswered(questions[1], { tools: [] }), false);
  assert.deepEqual(questionnaireProgress(questions, { role: "dev", notes: " hi " }),
    { answered: 2, total: 3, percent: 67 });
  assert.equal(questionnaireStepText(0, 3), "Question 1 of 3");
  assert.equal(clampQuestionnaireStep(9, 3), 2);
  assert.equal(clampQuestionnaireStep(-1, 3), 0);
  assert.match(questionnaireQuestionError(questions[0], {}), /Choose an answer/);
  assert.equal(questionnaireQuestionError(questions[2], {}), null);
  assert.deepEqual(toggleQuestionnaireOption({}, "tools", "react"),
    { tools: ["react"] });
  assert.deepEqual(
    toggleQuestionnaireOption({ tools: ["react"] }, "tools", "react"),
    { tools: [] });
  assert.equal(questionnaireClassName(), "sb-questionnaire");
});

test("sidebar items, current, labels and class names", () => {
  const groups = [
    { id: "main", label: "Main", items: [
      { id: "home", label: "Home", href: "/", current: true },
      { id: "inbox", label: "Inbox", href: "/inbox", badge: "3" },
    ] },
  ];
  assert.equal(sidebarItems(groups).length, 2);
  assert.equal(sidebarCurrentItem(groups).id, "home");
  assert.equal(sidebarItemLabel(groups[0].items[1], true), "Inbox, 3");
  assert.equal(sidebarItemInitial(groups[0].items[0]), "H");
  assert.equal(sidebarItemInitial({ id: "x", label: "  billing" }), "B");
  assert.equal(sidebarItemInitial({ id: "x", label: " " }), "?");
  assert.equal(sidebarToggleLabel(false, "Primary"), "Collapse Primary");
  assert.equal(sidebarToggleLabel(true, "Primary"), "Expand Primary");
  assert.equal(sidebarClassName(), "sb-sidebar");
  assert.equal(sidebarClassName(true), "sb-sidebar sb-sidebar--collapsed");
});
