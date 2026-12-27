import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Calendar, Carousel, Combobox, Command, Resizable, ResizablePanelGroup,
} from "../dist/index.js";

test("calendar: grid, month heading, selected/today/disabled days, roving tabindex", () => {
  const out = renderToStaticMarkup(h(Calendar, {
    label: "Choose a delivery date", defaultValue: "2026-12-21",
    defaultMonth: "2026-12", min: "2026-12-02", disabledDates: ["2026-12-25"],
  }));
  assert.match(out, /aria-label="Previous month"/);
  assert.match(out, /aria-label="Next month"/);
  assert.match(out, /aria-live="polite">December 2026<\/p>/);
  assert.match(out, /role="grid" aria-label="Choose a delivery date, December 2026"/);
  assert.match(out, /role="columnheader" class="wc-calendar__weekday">Mon<\/span>/);
  assert.match(out, /role="gridcell" aria-selected="true"/);
  assert.match(out, /aria-label="Monday, December 21, 2026" data-selected="true"/);
  assert.doesNotMatch(out, /aria-pressed/);
  assert.match(out, /tabindex="0"[^>]*>21<\/button>/);
  assert.match(out, /aria-label="Friday, December 25, 2026, unavailable" aria-disabled="true"/);
  assert.match(out, /Selected: Monday, December 21, 2026/);
});

test("carousel: roledescription, hidden slides, dots, ends, status", () => {
  const items = [
    { id: "a", title: "Alpha", description: "First" },
    { id: "b", title: "Beta" },
    { id: "c", title: "Gamma" },
  ];
  const out = renderToStaticMarkup(h(Carousel, {
    label: "Featured projects", items, defaultIndex: 1,
  }));
  assert.match(out, /role="region" aria-roledescription="carousel" aria-label="Featured projects" data-index="1"/);
  assert.match(out, /aria-roledescription="slide" aria-label="Slide 2 of 3: Beta"/);
  assert.match(out, /aria-label="Slide 1 of 3: Alpha" hidden/);
  assert.match(out, /aria-label="Previous slide"/);
  assert.match(out, /aria-label="Go to Slide 2 of 3: Beta" aria-current="true" tabindex="0"/);
  assert.match(out, /aria-live="polite">Slide 2 of 3: Beta<\/p>/);
  const first = renderToStaticMarkup(h(Carousel, { label: "Set", items }));
  assert.match(first, /aria-label="Previous slide" disabled/);
  const auto = renderToStaticMarkup(h(Carousel, {
    label: "Set", items, autoPlay: 5000, loop: true,
  }));
  assert.match(auto, /aria-pressed="false">Pause<\/button>/);
});

test("combobox: label, combobox input, hidden listbox, clear, error", () => {
  const options = [
    { value: "react", label: "React", group: "Web" },
    { value: "vue", label: "Vue", group: "Web", disabled: true },
  ];
  const out = renderToStaticMarkup(h(Combobox, {
    label: "Framework", options, defaultValue: "react",
    description: "Pick one.", emptyText: "No frameworks match", name: "framework",
  }));
  assert.match(out, /<label class="wc-combobox__label" for="[^"]+-input">Framework<\/label>/);
  assert.match(out, /role="combobox" aria-expanded="false" aria-controls="[^"]+-listbox" aria-autocomplete="list"/);
  assert.match(out, /value="React"/);
  assert.match(out, /aria-label="Clear Framework"/);
  assert.match(out, /role="listbox" aria-label="Framework" hidden/);
  assert.match(out, /role="option" aria-selected="true"/);
  assert.match(out, /✓ React/);
  assert.match(out, /type="hidden" name="framework" value="react"/);
  const bad = renderToStaticMarkup(h(Combobox, {
    label: "Framework", options, error: "Choose a framework.",
  }));
  assert.match(bad, /aria-invalid="true"/);
  assert.match(bad, /role="alert">Choose a framework\.<\/p>/);
});

test("command: trigger, dialog, combobox search, grouped listbox, shortcut hint", () => {
  const items = [
    { id: "new", label: "Create project", group: "Actions", shortcut: "⌘N" },
    { id: "theme", label: "Toggle theme", group: "View", description: "Light or dark" },
  ];
  const out = renderToStaticMarkup(h(Command, {
    title: "Command palette", items, triggerLabel: "Open command palette",
    shortcut: true,
  }));
  assert.match(out, /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(out, /Open command palette<span aria-hidden="true"> ⌘K<\/span>/);
  assert.match(out, /<dialog class="wc-command" aria-labelledby="[^"]+-title">/);
  assert.match(out, /role="combobox" aria-expanded="false" aria-controls="[^"]+-listbox"/);
  assert.match(out, /role="listbox" aria-label="Command palette"/);
  assert.match(out, /role="group" aria-label="Actions"/);
  assert.match(out, /role="option" aria-selected="false"/);
  assert.match(out, /wc-command__shortcut" aria-hidden="true">⌘N<\/span>/);
});

test("resizable: group, labelled panels, separator value contract, alias", () => {
  const panels = [
    { id: "side", label: "Sidebar", description: "Navigation", defaultSize: 30, minSize: 15, maxSize: 60 },
    { id: "main", label: "Editor", defaultSize: 70 },
  ];
  const out = renderToStaticMarkup(h(Resizable, { label: "Editor layout", panels }));
  assert.match(out, /role="group" aria-label="Editor layout" data-direction="horizontal" class="wc-resizable wc-resizable--horizontal"/);
  assert.match(out, /<section aria-label="Sidebar" class="wc-resizable__panel" style="flex-basis:30%/);
  assert.match(out, /role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize Sidebar" aria-valuenow="30" aria-valuemin="15" aria-valuemax="60" aria-valuetext="Sidebar size 30 percent"/);
  const vertical = renderToStaticMarkup(h(ResizablePanelGroup, {
    label: "Stack", panels, direction: "vertical",
  }));
  assert.match(vertical, /wc-resizable--vertical/);
  assert.match(vertical, /aria-orientation="horizontal"/);
});
