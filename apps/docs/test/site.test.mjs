import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { buildSite, loadRegistry } from "../src/site.mjs";

const outDir = mkdtempSync(join(tmpdir(), "steadyblocks-docs-"));
const { pages } = buildSite({ outDir });
const registry = loadRegistry();

const read = (path) => readFileSync(join(outDir, path), "utf8");
const htmlFiles = [];
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) htmlFiles.push(full);
  }
})(outDir);

test("emits every docs page", () => {
  const expected = [
    "",
    "getting-started/",
    "theming/",
    "components/",
    ...registry.components.map((c) => `components/${c.name}/`),
    "react-native/",
    "accessibility/",
    "agents/",
  ];
  assert.deepEqual([...pages].sort(), expected.sort());
  for (const page of expected) assert.ok(existsSync(join(outDir, page, "index.html")), page);
});

test("registry components are present with honest availability", () => {
  const index = read("components/index.html");
  for (const component of registry.components) {
    assert.ok(index.includes(`components/${component.name}/`), component.name);
    const page = read(`components/${component.name}/index.html`);
    for (const variant of component.variants ?? []) assert.ok(page.includes(variant), variant);
    for (const state of component.states) assert.ok(page.includes(state), state);
    for (const pkg of Object.values(component.implementations)) assert.ok(page.includes(pkg), pkg);
  }
  // Dialog is in the React Native adapter — the site must show the RN example.
  assert.match(read("components/dialog/index.html"), /@steadyblocks\/react-native/);
  assert.match(read("components/dialog/index.html"), /accessibilityViewIsModal/);
  assert.doesNotMatch(read("react-native/index.html"), /Dialog is not in the React Native adapter yet/);
});

test("no placeholder text, honest release status", () => {
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    assert.doesNotMatch(html, /docs placeholder|placeholder for the|coming soon/i, file);
    assert.doesNotMatch(html, /lorem/i, file);
  }
  assert.match(read("index.html"), /0\.1\.0 is published on npm/);
  assert.doesNotMatch(read("index.html"), /not on npm yet|pre-release/i);
  assert.match(read("getting-started/index.html"), /migrate.*not implemented/is);
  assert.match(read("agents/index.html"), /migration_plan.*not implemented/is);
});

test("internal links resolve to emitted files", () => {
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const clean = target.split("#")[0];
      if (!clean) continue;
      let resolved = resolve(dirname(file), clean);
      if (clean.endsWith("/")) resolved = join(resolved, "index.html");
      assert.ok(existsSync(resolved), `${file}: ${target} -> ${resolved}`);
    }
  }
});

test("real token/component CSS and machine-readable files are emitted", () => {
  for (const name of ["tokens.css", "button.css", "input.css", "dialog.css", "card.css", "display.css", "form.css", "disclosure.css", "layout.css", "overlay.css", "form-advanced.css", "data.css", "navigation.css", "agent-chat.css", "feedback.css", "advanced-inputs.css", "final-components.css", "site.css", "site.js"]) {
    assert.ok(existsSync(join(outDir, "assets", name)), name);
  }
  const tokens = read("assets/tokens.css");
  for (const palette of registry.themes.palettes) assert.ok(tokens.includes(`data-sb-palette="${palette}"`), palette);
  assert.deepEqual(JSON.parse(read("registry.json")), registry);
  assert.match(read("llms.txt"), /# Steadyblocks/);
});

test("palette switcher lists curated palettes only; skip link and landmarks present", () => {
  const home = read("index.html");
  for (const palette of registry.themes.curatedPalettes) {
    assert.ok(home.includes(`<option value="${palette}">`), palette);
  }
  for (const palette of registry.themes.deprecatedPalettes) {
    assert.ok(!home.includes(`<option value="${palette}">`), palette);
  }
  assert.match(read("theming/index.html"), /data-sb-density/);
  assert.match(read("theming/index.html"), /Deprecated, still resolving/);
  assert.match(home, /class="skip-link" href="#main"/);
  assert.match(home, /<header/);
  assert.match(home, /<nav[^>]+aria-label="Documentation"/);
  assert.match(home, /<main id="main">/);
  assert.match(home, /<footer/);
  // Live demos use the real class contract.
  assert.match(read("components/button/index.html"), /sb-button sb-button--primary/);
  assert.match(read("components/dialog/index.html"), /<dialog class="sb-dialog/);
  assert.match(read("components/badge/index.html"), /sb-badge sb-badge--success/);
  assert.match(read("components/progress/index.html"), /role="progressbar" aria-label="Upload progress"/);
  assert.match(read("components/avatar/index.html"), /sb-avatar sb-avatar--lg/);
  assert.match(read("components/checkbox/index.html"), /sb-checkbox sb-checkbox--md/);
  assert.match(read("components/switch/index.html"), /role="switch"/);
  assert.match(read("components/radio-group/index.html"), /<fieldset class="sb-radio-group/);
  assert.match(read("components/radio-group/index.html"), /<h1>Radio Group<\/h1>/);
  assert.match(read("components/textarea/index.html"), /sb-textarea sb-textarea--md/);
  assert.match(read("components/alert/index.html"), /role="alert" class="sb-alert sb-alert--danger"/);
  assert.match(read("components/accordion/index.html"), /aria-expanded="true" aria-controls="[^"]+-content"/);
  assert.match(read("components/collapsible/index.html"), /sb-collapsible__trigger/);
  assert.match(read("components/tabs/index.html"), /role="tablist"/);
  assert.match(read("components/tabs/index.html"), /aria-selected="true"/);
  assert.match(read("components/toggle/index.html"), /aria-pressed="true"/);
  assert.match(read("index.html"), /66 of 66/);
  assert.match(read("components/aspect-ratio/index.html"), /sb-aspect-ratio" style="aspect-ratio:16 \/ 9"/);
  assert.match(read("components/breadcrumb/index.html"), /aria-label="Breadcrumb"/);
  assert.match(read("components/breadcrumb/index.html"), /aria-current="page"/);
  assert.match(read("components/button-group/index.html"), /role="group" aria-label="Text alignment"/);
  assert.match(read("components/kbd/index.html"), /<kbd class="sb-kbd sb-kbd--md" aria-label="Command">/);
  assert.match(read("components/typography/index.html"), /sb-typography--lead/);
  assert.match(read("components/typography/index.html"), /<h1>Typography<\/h1>/);
  assert.match(read("components/popover/index.html"), /aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-popover-content"/);
  assert.match(read("components/tooltip/index.html"), /role="tooltip"/);
  assert.match(read("components/hover-card/index.html"), /<h1>Hover Card<\/h1>/);
  assert.match(read("components/sheet/index.html"), /sb-sheet__content--right/);
  assert.match(read("components/drawer/index.html"), /sb-drawer__handle" aria-hidden="true"/);
  assert.match(read("components/drawer/index.html"), /visual only/);
  assert.match(read("components/field/index.html"), /aria-describedby="demo-field-email-description demo-field-email-error"/);
  assert.match(read("components/input-group/index.html"), /role="group" aria-labelledby="demo-price-label"/);
  assert.match(read("components/input-group/index.html"), /sb-sr-only" id="demo-price-prefix">US dollars/);
  assert.match(read("components/input-otp/index.html"), /autocomplete="one-time-code"/);
  assert.match(read("components/input-otp/index.html"), /sb-input-otp__segments" aria-hidden="true"/);
  assert.match(read("components/native-select/index.html"), /<select class="sb-native-select sb-native-select--md"/);
  assert.match(read("components/slider/index.html"), /<input class="sb-slider__input"[^>]*type="range"/);
  assert.match(read("components/slider/index.html"), /aria-valuetext="40%"/);
  assert.match(read("components/dropdown-menu/index.html"), /aria-haspopup="menu" aria-expanded="false"/);
  assert.match(read("components/dropdown-menu/index.html"), /role="menuitem"/);
  assert.match(read("components/select/index.html"), /role="combobox" aria-haspopup="listbox"/);
  assert.match(read("components/select/index.html"), /role="listbox"/);
  assert.match(read("components/table/index.html"), /<caption class="sb-table__caption">Projects<\/caption>/);
  assert.match(read("components/table/index.html"), /aria-sort="ascending"/);
  assert.match(read("components/pagination/index.html"), /aria-current="page"/);
  assert.match(read("components/scroll-area/index.html"), /role="region" aria-label="Release notes" tabindex="0"/);
  assert.match(read("components/alert-dialog/index.html"), /role="alertdialog" aria-modal="true"/);
  assert.match(read("components/alert-dialog/index.html"), /sb-alert-dialog__action--destructive/);
  assert.match(read("components/context-menu/index.html"), /aria-label="Project actions" aria-haspopup="menu"/);
  assert.match(read("components/menubar/index.html"), /role="menubar" aria-label="Project commands"/);
  assert.match(read("components/navigation-menu/index.html"), /<nav aria-label="Main"/);
  assert.match(read("components/navigation-menu/index.html"), /aria-current="page"/);
  assert.match(read("components/toggle-group/index.html"), /role="group" aria-label="Text alignment"/);
  assert.match(read("components/toggle-group/index.html"), /aria-pressed="true"/);
  assert.match(read("components/attachment/index.html"), /aria-label="Remove attachment report\.pdf"/);
  assert.match(read("components/attachment/index.html"), /PDF · 1\.5 KB · Ready/);
  assert.match(read("components/bubble/index.html"), /sb-bubble--user sb-bubble--end sb-bubble--first/);
  assert.match(read("components/message/index.html"), /aria-label="Message from You, 10:42, Read"/);
  assert.match(read("components/message/index.html"), /role="alert">Failed to send/);
  assert.match(read("components/message-scroller/index.html"), /role="log" aria-label="Support conversation" tabindex="0"/);
  assert.match(read("components/message-scroller/index.html"), /aria-label="Scroll to latest message"/);
  assert.match(read("components/trace/index.html"), /1 of 4 steps succeeded, 1 failed/);
  assert.match(read("components/trace/index.html"), /aria-expanded="true" aria-controls="demo-trace-write-detail"/);
  assert.match(read("components/empty/index.html"), /role="status" aria-labelledby="demo-empty-title"/);
  assert.match(read("components/empty/index.html"), /<h2 id="demo-empty-title" class="sb-empty__title">No projects yet<\/h2>/);
  assert.match(read("components/item/index.html"), /<ul aria-label="Projects" class="sb-item-group">/);
  assert.match(read("components/item/index.html"), /aria-current="true"/);
  assert.match(read("components/item/index.html"), /✓ Selected/);
  assert.match(read("components/marker/index.html"), /sb-marker--warning/);
  assert.match(read("components/marker/index.html"), /sb-marker__label">Overdue<\/span>/);
  assert.match(read("components/direction/index.html"), /dir="rtl" lang="ar" data-direction="rtl"/);
  assert.match(read("components/toast/index.html"), /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(read("components/toast/index.html"), /role="alert" aria-live="assertive" aria-atomic="true"/);
  assert.match(read("components/toast/index.html"), /aria-label="Dismiss notification: Project saved"/);
  assert.match(read("components/toast/index.html"), /assets\/feedback\.css/);
  assert.match(read("components/calendar/index.html"), /role="grid" aria-label="Choose a delivery date, December 2026"/);
  assert.match(read("components/calendar/index.html"), /aria-label="Monday, December 21, 2026" aria-pressed="true"/);
  assert.match(read("components/carousel/index.html"), /aria-roledescription="carousel" aria-label="Featured projects"/);
  assert.match(read("components/carousel/index.html"), /Slide 1 of 3: Alpha/);
  assert.match(read("components/combobox/index.html"), /role="combobox" aria-expanded="false"/);
  assert.match(read("components/combobox/index.html"), /role="listbox" aria-label="Framework"/);
  assert.match(read("components/command/index.html"), /aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(read("components/command/index.html"), /role="group" aria-label="Actions"/);
  assert.match(read("components/resizable/index.html"), /role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize Sidebar" aria-valuenow="30"/);
  assert.match(read("components/resizable/index.html"), /assets\/advanced-inputs\.css/);
  assert.match(read("components/chart/index.html"), /<figure class="sb-chart sb-chart--bar" aria-labelledby="demo-chart-title">/);
  assert.match(read("components/chart/index.html"), /<caption>Signups by week data \(signups\)<\/caption>/);
  assert.match(read("components/chart/index.html"), /Highest: Week 2: 67 signups/);
  assert.match(read("components/code-block/index.html"), /aria-label="Copy code: install\.ts"/);
  assert.match(read("components/code-block/index.html"), /<pre class="sb-code-block__pre" tabindex="0" aria-label="install\.ts">/);
  assert.match(read("components/data-table/index.html"), /<caption class="sb-data-table__caption">Projects<\/caption>/);
  assert.match(read("components/data-table/index.html"), /aria-sort="ascending"/);
  assert.match(read("components/data-table/index.html"), /aria-label="Select row Alpha"/);
  assert.match(read("components/date-picker/index.html"), /<input id="demo-date-picker-input" class="sb-date-picker__input" type="date"/);
  assert.match(read("components/date-picker/index.html"), /aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-date-picker-panel"/);
  assert.match(read("components/questionnaire/index.html"), /Question 1 of 2/);
  assert.match(read("components/questionnaire/index.html"), /role="progressbar" aria-label="Onboarding questions progress"/);
  assert.match(read("components/questionnaire/index.html"), /<legend class="sb-questionnaire__legend">Your role\?/);
  assert.match(read("components/sidebar/index.html"), /<nav class="sb-sidebar" aria-label="Primary"/);
  assert.match(read("components/sidebar/index.html"), /aria-current="page"/);
  assert.match(read("components/sidebar/index.html"), /aria-label="Collapse Primary"/);
  assert.match(read("components/sidebar/index.html"), /assets\/final-components\.css/);
});
