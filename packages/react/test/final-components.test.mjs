import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar,
} from "../dist/index.js";

test("chart: labelled figure, aria-hidden bars, data table, summary, empty", () => {
  const out = renderToStaticMarkup(h(Chart, {
    title: "Signups by week", unit: "signups",
    data: [
      { label: "Week 1", value: 42, description: "Launch week" },
      { label: "Week 2", value: 67 },
    ],
  }));
  assert.match(out, /<figure[^>]*aria-labelledby="[^"]+-title"[^>]*class="sb-chart sb-chart--bar">/);
  assert.match(out, /<figcaption[^>]*>Signups by week<\/figcaption>/);
  assert.match(out, /Highest: Week 2: 67 signups\. Lowest: Week 1: 42 signups\./);
  assert.match(out, /class="sb-chart__visual" aria-hidden="true"/);
  assert.match(out, /<caption>Signups by week data \(signups\)<\/caption>/);
  assert.match(out, /<th scope="col">Value \(signups\)<\/th>/);
  assert.match(out, /<th scope="row">Week 1<\/th><td>42<\/td><td>Launch week<\/td>/);
  const empty = renderToStaticMarkup(h(Chart, { title: "Signups", data: [] }));
  assert.match(empty, /No data to chart\./);
});

test("code-block: language header, copy button, pre/code, line numbers", () => {
  const out = renderToStaticMarkup(h(CodeBlock, {
    title: "install.ts", language: "ts", showLineNumbers: true,
    code: 'import { Button } from "@steadyblocks/react";\nconst x = 1;',
  }));
  assert.match(out, /sb-code-block__title">install\.ts<\/span>/);
  assert.match(out, /sb-code-block__language">TypeScript<\/span>/);
  assert.match(out, /aria-label="Copy code: install\.ts">Copy<\/button>/);
  assert.match(out, /<pre class="sb-code-block__pre" tabindex="0" role="region" aria-label="install\.ts">/);
  assert.match(out, /class="sb-code-block__code language-ts"/);
  assert.match(out, /sb-code-block__line-number" aria-hidden="true">1<\/span>/);
  const plain = renderToStaticMarkup(h(CodeBlock, {
    language: "sh", copyable: false, code: "pnpm build",
  }));
  assert.doesNotMatch(plain, /sb-code-block__copy/);
  assert.match(plain, /aria-label="Shell code"/);
});

const columns = [
  { key: "name", label: "Name", sortable: true },
  { key: "stars", label: "Stars", sortable: true, align: "end" },
];
const rows = [
  { id: "a", cells: { name: "Alpha", stars: 42 } },
  { id: "b", cells: { name: "Beta", stars: 67 } },
  { id: "c", cells: { name: "Gamma", stars: 12 } },
];

test("data-table: caption, aria-sort, selection, filter, pagination", () => {
  const out = renderToStaticMarkup(h(DataTable, {
    label: "Projects", columns, rows, searchable: true, selectable: true,
    pageSize: 2, defaultSelectedIds: ["b"],
    defaultSort: { key: "stars", direction: "descending" },
  }));
  assert.match(out, /<caption class="sb-data-table__caption">Projects<\/caption>/);
  assert.match(out, /aria-sort="descending"><button type="button" class="sb-data-table__sort" aria-label="Sort by Stars">/);
  assert.match(out, /<label class="sb-data-table__filter-label" for="[^"]+-filter">Filter rows/);
  assert.match(out, /aria-label="Select all rows on this page"/);
  assert.match(out, /aria-label="Select row Beta" checked=""/);
  assert.match(out, /sb-data-table__selected-cue"> Selected<\/span>/);
  assert.match(out, /data-selected="true"/);
  assert.match(out, /aria-live="polite">2 of 3 rows, 1 selected<\/p>/);
  assert.match(out, /<nav class="sb-data-table__pagination" aria-label="Projects pagination">/);
  assert.match(out, /Page 1 of 2/);
  // Sorted descending: Beta (67) renders before Alpha (42) on page 1.
  assert.ok(out.indexOf("Beta") < out.indexOf("Alpha"));
  const empty = renderToStaticMarkup(h(DataTable, { label: "Projects", columns, rows: [] }));
  assert.match(empty, /No rows match\./);
});

test("date-picker: label, native input, calendar toggle, value words, error", () => {
  const out = renderToStaticMarkup(h(DatePicker, {
    label: "Delivery date", defaultValue: "2026-12-21",
    min: "2026-12-01", max: "2027-01-31", required: true,
    description: "Pick a weekday.",
  }));
  assert.match(out, /<label class="sb-date-picker__label" for="[^"]+-input">Delivery date/);
  assert.match(out, /<input id="[^"]+-input" class="sb-date-picker__input" type="date" min="2026-12-01" max="2027-01-31" required=""/);
  assert.match(out, /value="2026-12-21"\/>/);
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false" aria-controls="[^"]+-panel" aria-label="Open calendar for Delivery date"/);
  assert.match(out, /role="dialog" aria-label="Delivery date calendar" hidden=""/);
  assert.match(out, /aria-live="polite">Monday, December 21, 2026<\/p>/);
  const bad = renderToStaticMarkup(h(DatePicker, {
    label: "Delivery date", defaultValue: "2026-11-30", min: "2026-12-01",
  }));
  assert.match(bad, /aria-invalid="true"/);
  assert.match(bad, /role="alert">Choose a date on or after/);
});

test("questionnaire: title, progress, fieldset/legend, options, nav", () => {
  const out = renderToStaticMarkup(h(Questionnaire, {
    title: "Onboarding questions",
    questions: [
      { id: "role", label: "Your role?", type: "single", required: true,
        options: [
          { value: "dev", label: "Developer" },
          { value: "pm", label: "Product manager" },
        ] },
      { id: "notes", label: "Anything else?", type: "text" },
    ],
    defaultAnswers: { role: "dev" },
  }));
  assert.match(out, /<h2[^>]*class="sb-questionnaire__title">Onboarding questions<\/h2>/);
  assert.match(out, /aria-live="polite">Question 1 of 2 · 1 of 2 answered<\/p>/);
  assert.match(out, /role="progressbar" aria-label="Onboarding questions progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"/);
  assert.match(out, /<fieldset tabindex="-1" class="sb-questionnaire__fieldset">/);
  assert.match(out, /<legend class="sb-questionnaire__legend">Your role\?/);
  assert.match(out, /<input type="radio" required="" name="[^"]+-role" checked="" value="dev"\/>/);
  assert.match(out, /disabled="">Back<\/button>/);
  assert.match(out, />Next<\/button>/);
  const empty = renderToStaticMarkup(h(Questionnaire, {
    title: "Onboarding", questions: [],
  }));
  assert.match(empty, /No questions yet\./);
});

test("sidebar: nav landmark, groups, current, badge, collapse toggle", () => {
  const groups = [
    { id: "main", label: "Main", items: [
      { id: "home", label: "Home", href: "/", current: true },
      { id: "inbox", label: "Inbox", href: "/inbox", badge: "3" },
      { id: "settings", label: "Settings" },
      { id: "reports", label: "Reports", disabled: true },
    ] },
  ];
  const out = renderToStaticMarkup(h(Sidebar, {
    label: "Primary", title: "Steadyblocks", groups, footer: "Signed in",
  }));
  assert.match(out, /<nav aria-label="Primary" class="sb-sidebar">/);
  assert.match(out, /aria-expanded="true" aria-label="Collapse Primary"/);
  assert.match(out, /sb-sidebar__group-label">Main<\/p>/);
  assert.match(out, /<a class="sb-sidebar__item" href="\/" aria-current="page">/);
  assert.match(out, /sb-sidebar__current-cue">Current<\/span>/);
  assert.match(out, /sb-sidebar__badge">3<\/span>/);
  assert.match(out, /<button type="button" class="sb-sidebar__item" disabled="">/);
  assert.match(out, /sb-sidebar__footer">Signed in<\/div>/);
  const collapsed = renderToStaticMarkup(h(Sidebar, {
    label: "Primary", groups, defaultCollapsed: true,
  }));
  assert.match(collapsed, /data-collapsed="true" class="sb-sidebar sb-sidebar--collapsed"/);
  assert.match(collapsed, /aria-expanded="false" aria-label="Expand Primary"/);
  assert.match(collapsed, /aria-label="Inbox, 3"/);
  assert.match(collapsed, /sb-sidebar__item-initial" aria-hidden="true">H<\/span>/);
  assert.match(collapsed, /sb-sidebar__item-initial" aria-hidden="true">I<\/span>/);
});
