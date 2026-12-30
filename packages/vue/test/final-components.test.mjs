import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("chart: labelled figure, data table, summary", async () => {
  const out = await render(h(Chart, {
    title: "Signups by week", unit: "signups",
    data: [
      { label: "Week 1", value: 42 },
      { label: "Week 2", value: 67 },
    ],
  }));
  assert.match(out, /<figure[^>]*class="sb-chart sb-chart--bar">/);
  assert.match(out, /Highest: Week 2: 67 signups/);
  assert.match(out, /class="sb-chart__visual" aria-hidden="true"/);
  assert.match(out, /<caption>Signups by week data \(signups\)<\/caption>/);
  assert.match(out, /<th scope="row">Week 2<\/th><td>67<\/td>/);
});

test("code-block: language header, copy button, pre/code", async () => {
  const out = await render(h(CodeBlock, {
    title: "install.ts", language: "ts", code: "const x = 1;",
  }));
  assert.match(out, /sb-code-block__language">TypeScript<\/span>/);
  assert.match(out, /aria-label="Copy code: install\.ts">Copy<\/button>/);
  assert.match(out, /<pre class="sb-code-block__pre" tabindex="0" aria-label="install\.ts">/);
  assert.match(out, /class="sb-code-block__code language-ts">const x = 1;<\/code>/);
});

test("data-table: caption, aria-sort, selection, pagination", async () => {
  const out = await render(h(DataTable, {
    label: "Projects", searchable: true, selectable: true, pageSize: 2,
    columns: [
      { key: "name", label: "Name", sortable: true },
      { key: "stars", label: "Stars", sortable: true },
    ],
    rows: [
      { id: "a", cells: { name: "Alpha", stars: 42 } },
      { id: "b", cells: { name: "Beta", stars: 67 } },
      { id: "c", cells: { name: "Gamma", stars: 12 } },
    ],
    defaultSelectedIds: ["b"],
    defaultSort: { key: "stars", direction: "descending" },
  }));
  assert.match(out, /<caption class="sb-data-table__caption">Projects<\/caption>/);
  assert.match(out, /aria-sort="descending"/);
  assert.match(out, /aria-label="Select row Beta" checked/);
  assert.match(out, /Selected<\/span>/);
  assert.match(out, /Page 1 of 2/);
  assert.ok(out.indexOf("Beta") < out.indexOf("Alpha"));
});

test("date-picker: label, native input, toggle, error", async () => {
  const out = await render(h(DatePicker, {
    label: "Delivery date", defaultValue: "2026-12-21", required: true,
  }));
  assert.match(out, /<label class="sb-date-picker__label" for="[^"]+-input">Delivery date/);
  assert.match(out, /type="date"[^>]*value="2026-12-21"/);
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(out, /Monday, December 21, 2026/);
  const bad = await render(h(DatePicker, {
    label: "Delivery date", defaultValue: "2026-11-30", min: "2026-12-01",
  }));
  assert.match(bad, /aria-invalid="true"/);
  assert.match(bad, /role="alert">Choose a date on or after/);
});

test("questionnaire: progress, fieldset/legend, options", async () => {
  const out = await render(h(Questionnaire, {
    title: "Onboarding questions",
    questions: [
      { id: "role", label: "Your role?", type: "single", required: true,
        options: [
          { value: "dev", label: "Developer" },
          { value: "pm", label: "Product manager" },
        ] },
    ],
    defaultAnswers: { role: "dev" },
  }));
  assert.match(out, /Question 1 of 1 · 1 of 1 answered/);
  assert.match(out, /role="progressbar"[^>]*aria-valuenow="100"/);
  assert.match(out, /<fieldset class="sb-questionnaire__fieldset">/);
  assert.match(out, /<legend class="sb-questionnaire__legend">Your role\?/);
  assert.match(out, /type="radio"[^>]*value="dev" checked/);
  assert.match(out, />Submit answers<\/button>/);
});

test("sidebar: nav landmark, current, badge, collapsed names", async () => {
  const groups = [
    { id: "main", label: "Main", items: [
      { id: "home", label: "Home", href: "/", current: true },
      { id: "inbox", label: "Inbox", href: "/inbox", badge: "3" },
    ] },
  ];
  const out = await render(h(Sidebar, { label: "Primary", title: "Steadyblocks", groups }));
  assert.match(out, /<nav aria-label="Primary" class="sb-sidebar">/);
  assert.match(out, /aria-expanded="true" aria-label="Collapse Primary"/);
  assert.match(out, /href="\/" aria-current="page"/);
  assert.match(out, /sb-sidebar__badge">3<\/span>/);
  const collapsed = await render(h(Sidebar, {
    label: "Primary", groups, defaultCollapsed: true,
  }));
  assert.match(collapsed, /sb-sidebar--collapsed/);
  assert.match(collapsed, /aria-label="Inbox, 3"/);
  assert.match(collapsed, /sb-sidebar__item-initial" aria-hidden="true">H<\/span>/);
});
