import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Calendar, Carousel, Combobox, Command, Resizable, ResizablePanelGroup,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("calendar: grid, selected day, month navigation", async () => {
  const out = await render(h(Calendar, {
    label: "Choose a delivery date", defaultValue: "2026-12-21",
    defaultMonth: "2026-12", disabledDates: ["2026-12-25"],
  }));
  assert.match(out, /aria-label="Previous month"/);
  assert.match(out, /role="grid" aria-label="Choose a delivery date, December 2026"/);
  assert.match(out, /role="gridcell" aria-selected="true"/);
  assert.match(out, /aria-label="Monday, December 21, 2026" aria-pressed="true"/);
  assert.match(out, /tabindex="0"[^>]*>21<\/button>/);
  assert.match(out, /Selected: Monday, December 21, 2026/);
});

test("carousel: region, slides, dots, status", async () => {
  const items = [
    { id: "a", title: "Alpha" }, { id: "b", title: "Beta" },
  ];
  const out = await render(h(Carousel, {
    label: "Featured projects", items, defaultIndex: 1,
  }));
  assert.match(out, /aria-roledescription="carousel" aria-label="Featured projects" data-index="1"/);
  assert.match(out, /aria-label="Slide 2 of 2: Beta"/);
  assert.match(out, /aria-label="Go to Slide 2 of 2: Beta" aria-current="true" tabindex="0"/);
  assert.match(out, /aria-live="polite">Slide 2 of 2: Beta<\/p>/);
});

test("combobox: combobox input, listbox, selected option", async () => {
  const out = await render(h(Combobox, {
    label: "Framework", defaultValue: "react",
    options: [{ value: "react", label: "React" }, { value: "vue", label: "Vue" }],
  }));
  assert.match(out, /role="combobox" aria-expanded="false"/);
  assert.match(out, /value="React"/);
  assert.match(out, /role="listbox" aria-label="Framework" hidden/);
  assert.match(out, /aria-selected="true"/);
  assert.match(out, /✓ React/);
});

test("command: trigger, dialog, grouped listbox", async () => {
  const out = await render(h(Command, {
    title: "Command palette", triggerLabel: "Open command palette",
    items: [{ id: "new", label: "Create project", group: "Actions" }],
  }));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(out, /<dialog class="wc-command"/);
  assert.match(out, /role="combobox" aria-expanded="false"/);
  assert.match(out, /role="group" aria-label="Actions"/);
});

test("resizable: separator value contract and alias", async () => {
  const panels = [
    { id: "side", label: "Sidebar", defaultSize: 30, minSize: 15, maxSize: 60 },
    { id: "main", label: "Editor", defaultSize: 70 },
  ];
  const out = await render(h(Resizable, { label: "Editor layout", panels }));
  assert.match(out, /role="group" aria-label="Editor layout"/);
  assert.match(out, /role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize Sidebar" aria-valuenow="30" aria-valuemin="15" aria-valuemax="60" aria-valuetext="Sidebar size 30 percent"/);
  const vertical = await render(h(ResizablePanelGroup, {
    label: "Stack", panels, direction: "vertical",
  }));
  assert.match(vertical, /aria-orientation="horizontal"/);
});
