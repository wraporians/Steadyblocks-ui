import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { callTool, toolDefinitions, tools } from "../dist/tools.js";
import { handleJsonRpc, handleLine } from "../dist/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, "..", "dist", "index.js");

test("tool list matches the registry contract", () => {
  assert.deepEqual([...tools], [
    "detect_framework",
    "list_components",
    "get_component",
    "get_tokens",
    "install_component",
    "check_accessibility",
    "migration_plan",
    "upgrade_diff",
  ]);
  assert.deepEqual(toolDefinitions.map((t) => t.name), [...tools]);
  for (const def of toolDefinitions) {
    assert.equal(def.inputSchema.type, "object", def.name);
    assert.ok(def.description.length > 20, def.name);
  }
});

test("detect_framework: RN vs React disambiguation, package manager", () => {
  const rn = callTool("detect_framework", {
    packageJson: { dependencies: { react: "^19", "react-native": "0.81" } },
    files: ["package.json", "pnpm-lock.yaml"],
  });
  assert.equal(rn.framework, "react-native");
  assert.equal(rn.adapterAvailable, true);
  assert.equal(rn.packageManager, "pnpm");

  const web = callTool("detect_framework", { dependencies: ["react", "next"] });
  assert.equal(web.framework, "react");

  const svelte = callTool("detect_framework", { dependencies: { svelte: "^5" } });
  assert.equal(svelte.framework, "svelte");
  assert.equal(svelte.adapterAvailable, false);
  assert.match(svelte.nextStep, /do not invent imports/);

  assert.throws(() => callTool("detect_framework", {}), /requires "packageJson"/);
});

test("list_components + get_component with spec and framework lines", () => {
  const list = callTool("list_components", { framework: "react-native" });
  const dialog = list.components.find((c) => c.name === "dialog");
  assert.equal(dialog.available, true);
  assert.equal(list.components.find((c) => c.name === "button").available, true);

  const button = callTool("get_component", { name: "button", framework: "vue" });
  assert.equal(button.importLine, 'import { Button } from "@steadyblocks/vue";');
  assert.ok(button.spec.agentRules.some((r) => r.includes("aria-label")));
  assert.ok(button.spec.states.includes("loading"));
  assert.deepEqual(button.cssImports, [
    'import "@steadyblocks/tokens/tokens.css";',
    'import "@steadyblocks/tokens/button.css";',
  ]);

  const dialogRn = callTool("get_component", { name: "dialog", framework: "react-native" });
  assert.equal(dialogRn.importLine, 'import { Dialog } from "@steadyblocks/react-native";');
  assert.deepEqual(dialogRn.cssImports, []);
  assert.throws(
    () => callTool("get_component", { name: "dialog", framework: "svelte" }),
    /@steadyblocks\/svelte is not implemented yet/,
  );
  assert.throws(() => callTool("get_component", { name: "hologram" }), /Unknown component/);
});

test("get_tokens returns real values, css vars, system pair", () => {
  const t = callTool("get_tokens", { palette: "ocean-depth", mode: "dark" });
  assert.match(t.tokens.surface, /^#[0-9a-f]{6}$/i);
  assert.equal(t.cssVariables["--sb-surface"], t.tokens.surface);
  assert.equal(t.selector, '[data-sb-palette="ocean-depth"][data-sb-mode="dark"]');
  assert.equal(t.palettes.length, 16);
  assert.equal(t.curatedPalettes.length, 4);
  assert.equal(t.deprecatedPalettes.length, 12);
  assert.equal(t.comfort.controlHeight, 44);
  assert.equal(t.tokens.danger, t.nativeTokens.danger);
  assert.equal(t.scaleCssVariables["--sb-spacing-md"], "var(--sb-space-3)");
  assert.match(t.nativeTokens.danger, /^#/);

  const system = callTool("get_tokens", { mode: "system" });
  assert.ok(system.light.surface && system.dark.surface);
  assert.notEqual(system.light.surface, system.dark.surface);

  assert.throws(() => callTool("get_tokens", { palette: "nope" }), /Unknown palette/);
});

test("install_component returns a plan, executes nothing", () => {
  const plan = callTool("install_component", {
    component: "card",
    packageJson: { dependencies: { react: "^19", expo: "~54" } },
    files: ["yarn.lock"],
  });
  assert.equal(plan.framework, "react-native");
  assert.equal(plan.installCommand, "yarn add @steadyblocks/react-native");
  assert.equal(plan.importLine, 'import { Card } from "@steadyblocks/react-native";');
  assert.deepEqual(plan.cssImports, []);
  assert.equal(plan.executes, false);
  assert.ok(plan.steps.some((s) => s.includes("steadyblocks add card")));

  const dialogPlan = callTool("install_component", { component: "dialog", framework: "react-native" });
  assert.equal(dialogPlan.importLine, 'import { Dialog } from "@steadyblocks/react-native";');
  assert.equal(dialogPlan.executes, false);
  assert.throws(
    () => callTool("install_component", { component: "dialog", framework: "svelte" }),
    /@steadyblocks\/svelte is not implemented yet/,
  );
  assert.throws(
    () => callTool("install_component", { component: "button" }),
    /needs either "framework" or "packageJson"/,
  );
});

test("check_accessibility catches spec violations, passes good usage", () => {
  const iconOnly = callTool("check_accessibility", {
    component: "button",
    snippet: '<Button variant="ghost">×</Button>',
  });
  assert.equal(iconOnly.ok, false);
  assert.ok(iconOnly.findings.some((f) => f.rule === "button-accessible-name" && f.severity === "error"));

  const goodButton = callTool("check_accessibility", {
    component: "button",
    snippet: '<Button aria-label="Close">×</Button>',
  });
  assert.equal(goodButton.ok, true);

  const divButton = callTool("check_accessibility", {
    component: "button",
    snippet: '<div onClick={save} style={{ color: "#ff0000", outline: "none" }}>Save</div>',
  });
  assert.ok(divButton.findings.some((f) => f.rule === "button-native-element"));
  assert.ok(divButton.findings.some((f) => f.rule === "focus-ring-preserved"));
  assert.ok(divButton.findings.some((f) => f.rule === "semantic-tokens" && f.severity === "warning"));

  const placeholderOnly = callTool("check_accessibility", {
    component: "input",
    snippet: '<Input placeholder="Email" />',
  });
  assert.equal(placeholderOnly.ok, false);
  assert.ok(placeholderOnly.findings.some((f) => f.rule === "input-visible-label"));
  assert.ok(placeholderOnly.findings.some((f) => f.rule === "input-placeholder-not-label"));

  const goodInput = callTool("check_accessibility", {
    component: "input",
    config: { props: { label: "Email", error: "Enter a valid email." } },
  });
  assert.equal(goodInput.ok, true);
  assert.deepEqual(goodInput.findings, []);

  const dialog = callTool("check_accessibility", {
    component: "dialog",
    snippet: "<Dialog open={open} onClose={close}>…</Dialog>",
  });
  assert.ok(dialog.findings.some((f) => f.rule === "dialog-title" && f.severity === "error"));

  const card = callTool("check_accessibility", {
    component: "card",
    snippet: "<Card onClick={go}><CardTitle>Hi</CardTitle></Card>",
  });
  assert.ok(card.findings.some((f) => f.rule === "card-not-click-target"));

  assert.throws(() => callTool("check_accessibility", { component: "button" }), /requires "snippet"/);
});

test("migration_plan and upgrade_diff are honest not-yet results", () => {
  const migration = callTool("migration_plan", { from: "shadcn" });
  assert.equal(migration.status, "not_yet_implemented");
  assert.match(migration.message, /no migration engine yet/);
  assert.deepEqual(migration.existsToday.components, ["button", "input", "dialog", "card", "badge", "avatar", "separator", "skeleton", "spinner", "progress", "label", "textarea", "checkbox", "switch", "radio-group", "alert", "accordion", "collapsible", "tabs", "toggle", "aspect-ratio", "breadcrumb", "button-group", "kbd", "typography", "icon", "popover", "tooltip", "hover-card", "sheet", "drawer", "field", "input-group", "input-otp", "native-select", "slider", "dropdown-menu", "select", "table", "pagination", "scroll-area", "alert-dialog", "context-menu", "menubar", "navigation-menu", "toggle-group", "attachment", "bubble", "message", "message-scroller", "trace", "empty", "item", "marker", "direction", "toast", "calendar", "carousel", "combobox", "command", "resizable", "chart", "code-block", "data-table", "date-picker", "questionnaire", "sidebar"]);
  assert.ok(migration.plannedPhases.length >= 3);

  const registryVersion = JSON.parse(readFileSync(join(here, "..", "..", "..", "registry", "registry.json"), "utf8")).version;
  const upgrade = callTool("upgrade_diff", { fromVersion: "0.0.0", toVersion: registryVersion });
  assert.equal(upgrade.status, "not_yet_implemented");
  assert.equal(upgrade.currentVersion, registryVersion);
  assert.match(upgrade.message, /No automated version diff yet/);
});

test("JSON-RPC: initialize, tools/list, tools/call, errors, notifications", () => {
  const init = handleJsonRpc({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } },
  });
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.equal(init.result.serverInfo.name, "steadyblocks");
  assert.deepEqual(init.result.capabilities, { tools: {} });

  assert.equal(handleJsonRpc({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
  assert.deepEqual(handleJsonRpc({ jsonrpc: "2.0", id: 2, method: "ping" }).result, {});

  const list = handleJsonRpc({ jsonrpc: "2.0", id: 3, method: "tools/list" });
  assert.equal(list.result.tools.length, 8);

  const call = handleJsonRpc({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "list_components", arguments: {} },
  });
  assert.equal(call.result.isError, false);
  assert.equal(call.result.structuredContent.components.length, 67);
  assert.equal(JSON.parse(call.result.content[0].text).components.length, 67);

  const badCall = handleJsonRpc({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: { name: "install_component", arguments: { component: "dialog", framework: "svelte" } },
  });
  assert.equal(badCall.result.isError, true);
  assert.equal(badCall.result.structuredContent.error, "adapter_not_implemented");

  assert.equal(handleJsonRpc({ jsonrpc: "2.0", id: 6, method: "nope" }).error.code, -32601);
  assert.equal(JSON.parse(handleLine("not json")).error.code, -32700);
  assert.equal(handleLine("   "), null);
});

test("stdio server end-to-end over a pipe", () => {
  const input = [
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }),
    JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "detect_framework", arguments: { dependencies: ["react", "expo"] } },
    }),
  ].join("\n");
  const proc = spawnSync(process.execPath, [bin], { input, encoding: "utf8", timeout: 10000 });
  assert.equal(proc.status, 0, proc.stderr);
  const lines = proc.stdout.trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(lines.length, 2); // notification gets no response
  assert.equal(lines[1].result.structuredContent.framework, "react-native");
});

test("display primitives: get_component spec and accessibility checks", () => {
  const progress = callTool("get_component", { name: "progress", framework: "react-native" });
  assert.equal(progress.spec.name, "progress");
  assert.ok(progress.spec.agentRules.some((r) => r.includes("@steadyblocks/react")));
  const unlabelled = callTool("check_accessibility", {
    component: "progress",
    snippet: "<Progress value={40} />",
  });
  assert.equal(unlabelled.ok, false);
  assert.ok(unlabelled.findings.some((f) => f.rule === "progress-label"));
  const labelled = callTool("check_accessibility", {
    component: "progress",
    snippet: '<Progress label="Upload progress" value={40} />',
  });
  assert.equal(labelled.ok, true);
  const clickableBadge = callTool("check_accessibility", {
    component: "badge",
    snippet: "<Badge onClick={go}>New</Badge>",
  });
  assert.ok(clickableBadge.findings.some((f) => f.rule === "badge-not-clickable"));
});

test("disclosure primitives: get_component spec and accessibility checks", () => {
  const tabs = callTool("get_component", { name: "tabs", framework: "react" });
  assert.equal(tabs.spec.name, "tabs");
  assert.deepEqual(tabs.cssImports, [
    'import "@steadyblocks/tokens/tokens.css";',
    'import "@steadyblocks/tokens/disclosure.css";',
  ]);
  assert.ok(tabs.notes.some((n) => n.includes("TabsList")));
  const untitled = callTool("check_accessibility", {
    component: "alert",
    snippet: '<Alert variant="danger" description="Card declined." />',
  });
  assert.equal(untitled.ok, false);
  assert.ok(untitled.findings.some((f) => f.rule === "alert-title"));
  const goodAlert = callTool("check_accessibility", {
    component: "alert",
    snippet: '<Alert variant="danger" title="Payment failed" description="Card declined." />',
  });
  assert.equal(goodAlert.ok, true);
  const unlabelledTabs = callTool("check_accessibility", {
    component: "tabs",
    snippet: "<Tabs><TabsList><TabsTrigger value=\"a\">A</TabsTrigger></TabsList><TabsContent value=\"a\">a</TabsContent></Tabs>",
  });
  assert.ok(unlabelledTabs.findings.some((f) => f.rule === "tabs-list-label"));
  const iconToggle = callTool("check_accessibility", {
    component: "toggle",
    snippet: "<Toggle>×</Toggle>",
  });
  assert.equal(iconToggle.ok, false);
  assert.ok(iconToggle.findings.some((f) => f.rule === "toggle-accessible-name"));
  const goodToggle = callTool("check_accessibility", {
    component: "toggle",
    snippet: '<Toggle aria-label="Bold">×</Toggle>',
  });
  assert.equal(goodToggle.ok, true);
});

test("layout primitives: get_component spec and accessibility checks", () => {
  const breadcrumb = callTool("get_component", { name: "breadcrumb", framework: "react" });
  assert.equal(breadcrumb.spec.name, "breadcrumb");
  assert.deepEqual(breadcrumb.cssImports, [
    'import "@steadyblocks/tokens/tokens.css";',
    'import "@steadyblocks/tokens/layout.css";',
  ]);
  assert.ok(breadcrumb.notes.some((n) => n.includes("BreadcrumbList")));
  const goodBreadcrumb = callTool("check_accessibility", {
    component: "breadcrumb",
    snippet: '<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Billing", current: true }]} />',
  });
  assert.equal(goodBreadcrumb.ok, true);
  const linkedCurrent = callTool("check_accessibility", {
    component: "breadcrumb",
    snippet: '<Breadcrumb><BreadcrumbLink href="/billing" aria-current="page">Billing</BreadcrumbLink></Breadcrumb>',
  });
  assert.ok(linkedCurrent.findings.some((f) => f.rule === "breadcrumb-current-page" && f.severity === "error"));
  const unlabelledGroup = callTool("check_accessibility", {
    component: "button-group",
    snippet: "<ButtonGroup><Button>Left</Button><Button>Right</Button></ButtonGroup>",
  });
  assert.equal(unlabelledGroup.ok, false);
  assert.ok(unlabelledGroup.findings.some((f) => f.rule === "button-group-label"));
  const goodGroup = callTool("check_accessibility", {
    component: "button-group",
    snippet: '<ButtonGroup label="Text alignment"><Button>Left</Button></ButtonGroup>',
  });
  assert.equal(goodGroup.ok, true);
  const clickableKbd = callTool("check_accessibility", {
    component: "kbd",
    snippet: "<Kbd onClick={open}>K</Kbd>",
  });
  assert.ok(clickableKbd.findings.some((f) => f.rule === "kbd-not-interactive"));
  const symbolKbd = callTool("check_accessibility", { component: "kbd", snippet: "<Kbd>⌘</Kbd>" });
  assert.ok(symbolKbd.findings.some((f) => f.rule === "kbd-symbol-name"));
  const goodKbd = callTool("check_accessibility", { component: "kbd", snippet: '<Kbd aria-label="Command">⌘</Kbd>' });
  assert.equal(goodKbd.ok, true);
  const badRatio = callTool("check_accessibility", {
    component: "aspect-ratio",
    snippet: '<AspectRatio ratio={0}><img src="/x.jpg" alt="Team" /></AspectRatio>',
  });
  assert.ok(badRatio.findings.some((f) => f.rule === "aspect-ratio-value"));
  const goodRatio = callTool("check_accessibility", {
    component: "aspect-ratio",
    snippet: '<AspectRatio ratio={16 / 9}><img src="/x.jpg" alt="Team" /></AspectRatio>',
  });
  assert.equal(goodRatio.ok, true);
  const h1 = callTool("check_accessibility", {
    component: "typography",
    snippet: '<Typography variant="h1">Title</Typography>',
  });
  assert.ok(h1.findings.some((f) => f.rule === "typography-heading-order"));
  const decoupled = callTool("check_accessibility", {
    component: "typography",
    config: { props: { variant: "h2", as: "h3" } },
  });
  assert.equal(decoupled.ok, true);
});

test("overlay primitives: get_component spec and accessibility checks", () => {
  const popover = callTool("get_component", { name: "popover", framework: "react" });
  assert.equal(popover.spec.name, "popover");
  assert.ok(popover.cssImports.includes('import "@steadyblocks/tokens/overlay.css";'));
  assert.ok(popover.notes.some((n) => n.includes("PopoverTrigger")));
  const drawerRn = callTool("get_component", { name: "drawer", framework: "react-native" });
  assert.equal(drawerRn.importLine, 'import { Drawer } from "@steadyblocks/react-native";');
  assert.deepEqual(drawerRn.cssImports, []);

  const badPopover = callTool("check_accessibility", {
    component: "popover",
    snippet: "<Popover><PopoverTrigger>Click here</PopoverTrigger></Popover>",
  });
  assert.ok(badPopover.findings.some((f) => f.rule === "popover-trigger-content"));
  assert.ok(badPopover.findings.some((f) => f.rule === "popover-trigger-label"));

  const interactiveTooltip = callTool("check_accessibility", {
    component: "tooltip",
    snippet: '<Tooltip><TooltipTrigger aria-label="Save">Save</TooltipTrigger><TooltipContent><button>Undo</button></TooltipContent></Tooltip>',
  });
  assert.equal(interactiveTooltip.ok, false);
  assert.ok(interactiveTooltip.findings.some((f) => f.rule === "tooltip-not-interactive"));
  const goodTooltip = callTool("check_accessibility", {
    component: "tooltip",
    snippet: '<Tooltip><TooltipTrigger aria-label="Save">Save</TooltipTrigger><TooltipContent>Save changes</TooltipContent></Tooltip>',
  });
  assert.equal(goodTooltip.ok, true);

  const noTitle = callTool("check_accessibility", {
    component: "sheet",
    snippet: "<Sheet><SheetTrigger>Filters</SheetTrigger><SheetContent>Body</SheetContent></Sheet>",
  });
  assert.ok(noTitle.findings.some((f) => f.rule === "sheet-title" && f.severity === "error"));
  const badSide = callTool("check_accessibility", {
    component: "drawer", config: { title: "Actions", side: "diagonal" },
  });
  assert.ok(badSide.findings.some((f) => f.rule === "drawer-side"));
  const drag = callTool("check_accessibility", {
    component: "drawer",
    snippet: '<Drawer><DrawerContent title="Actions" onDrag={close}>Body</DrawerContent></Drawer>',
  });
  assert.ok(drag.findings.some((f) => f.rule === "drawer-handle-honest"));
  const goodSheet = callTool("check_accessibility", {
    component: "sheet",
    snippet: '<Sheet side="left"><SheetTrigger>Filters</SheetTrigger><SheetContent title="Filters">Body</SheetContent></Sheet>',
  });
  assert.equal(goodSheet.ok, true);
});

test("advanced form primitives: get_component spec and accessibility checks", () => {
  const otp = callTool("get_component", { name: "input-otp", framework: "react" });
  assert.equal(otp.spec.name, "input-otp");
  assert.equal(otp.importLine, 'import { InputOTP } from "@steadyblocks/react";');
  assert.ok(otp.cssImports.includes('import "@steadyblocks/tokens/form-advanced.css";'));
  assert.ok(otp.notes.some((n) => n.includes("one-time-code")));
  const sliderRn = callTool("get_component", { name: "slider", framework: "react-native" });
  assert.equal(sliderRn.importLine, 'import { Slider } from "@steadyblocks/react-native";');
  assert.deepEqual(sliderRn.cssImports, []);

  const badField = callTool("check_accessibility", {
    component: "field", snippet: "<Field><input type=\"email\" /></Field>",
  });
  assert.ok(badField.findings.some((f) => f.rule === "field-label" && f.severity === "error"));
  const badGroup = callTool("check_accessibility", {
    component: "input-group", snippet: '<InputGroup prefix="$" />',
  });
  assert.ok(badGroup.findings.some((f) => f.rule === "input-group-label"));
  const badOtp = callTool("check_accessibility", {
    component: "input-otp", snippet: '<InputOTP label="Code" autoComplete="off" />',
  });
  assert.ok(badOtp.findings.some((f) => f.rule === "input-otp-autocomplete" && f.severity === "error"));
  const goodOtp = callTool("check_accessibility", {
    component: "input-otp", snippet: '<InputOTP label="Verification code" length={6} />',
  });
  assert.equal(goodOtp.ok, true);
  const badSelect = callTool("check_accessibility", {
    component: "native-select", snippet: '<NativeSelect placeholder="Choose a country" />',
  });
  assert.ok(badSelect.findings.some((f) => f.rule === "native-select-label"));
  assert.ok(badSelect.findings.some((f) => f.rule === "native-select-placeholder"));
  const goodSelect = callTool("check_accessibility", {
    component: "native-select",
    config: { props: { label: "Country", placeholder: "Choose a country", options: [{ value: "in", label: "India" }] } },
  });
  assert.equal(goodSelect.ok, true);
  const badSlider = callTool("check_accessibility", {
    component: "slider", config: { props: { min: 100, max: 0, step: 0 } },
  });
  assert.ok(badSlider.findings.some((f) => f.rule === "slider-label"));
  assert.ok(badSlider.findings.some((f) => f.rule === "slider-range" && f.severity === "error"));
  const goodSlider = callTool("check_accessibility", {
    component: "slider", snippet: '<Slider label="Volume" unit="%" defaultValue={40} />',
  });
  assert.equal(goodSlider.ok, true);
});

test("data primitives: get_component spec and accessibility checks", () => {
  const menu = callTool("get_component", { name: "dropdown-menu", framework: "react" });
  assert.equal(menu.spec.name, "dropdown-menu");
  assert.equal(menu.importLine, 'import { DropdownMenu } from "@steadyblocks/react";');
  assert.ok(menu.cssImports.includes('import "@steadyblocks/tokens/data.css";'));
  const tableRn = callTool("get_component", { name: "table", framework: "react-native" });
  assert.equal(tableRn.importLine, 'import { Table } from "@steadyblocks/react-native";');
  assert.deepEqual(tableRn.cssImports, []);

  const badMenu = callTool("check_accessibility", {
    component: "dropdown-menu", snippet: "<DropdownMenu />",
  });
  assert.ok(badMenu.findings.some((f) => f.rule === "dropdown-menu-trigger" && f.severity === "error"));
  const badSelect = callTool("check_accessibility", {
    component: "select", snippet: '<Select placeholder="Choose a country" />',
  });
  assert.ok(badSelect.findings.some((f) => f.rule === "select-label"));
  assert.ok(badSelect.findings.some((f) => f.rule === "select-placeholder"));
  const goodSelect = callTool("check_accessibility", {
    component: "select",
    config: { props: { label: "Country", placeholder: "Choose", options: [{ value: "in", label: "India" }] } },
  });
  assert.equal(goodSelect.ok, true);
  const badTable = callTool("check_accessibility", {
    component: "table", snippet: "<Table><TableBody /></Table>",
  });
  assert.ok(badTable.findings.some((f) => f.rule === "table-caption" && f.severity === "error"));
  const badPagination = callTool("check_accessibility", {
    component: "pagination", snippet: "<Pagination><PaginationContent /></Pagination>",
  });
  assert.ok(badPagination.findings.some((f) => f.rule === "pagination-current"));
  const badScroll = callTool("check_accessibility", {
    component: "scroll-area", snippet: "<ScrollArea>Notes</ScrollArea>",
  });
  assert.ok(badScroll.findings.some((f) => f.rule === "scroll-area-label" && f.severity === "error"));
  const goodScroll = callTool("check_accessibility", {
    component: "scroll-area", snippet: '<ScrollArea label="Release notes" maxHeight={240}>Notes</ScrollArea>',
  });
  assert.equal(goodScroll.ok, true);
});

test("navigation primitives: get_component spec and accessibility checks", () => {
  const alert = callTool("get_component", { name: "alert-dialog", framework: "react" });
  assert.equal(alert.spec.name, "alert-dialog");
  assert.equal(alert.importLine, 'import { AlertDialog } from "@steadyblocks/react";');
  assert.ok(alert.cssImports.includes('import "@steadyblocks/tokens/navigation.css";'));
  const alertRn = callTool("get_component", { name: "alert-dialog", framework: "react-native" });
  assert.equal(alertRn.importLine, 'import { AlertDialog } from "@steadyblocks/react-native";');
  assert.deepEqual(alertRn.cssImports, []);

  const badAlert = callTool("check_accessibility", {
    component: "alert-dialog",
    snippet: '<AlertDialogContent title="Sure?" confirmLabel="OK" />',
  });
  assert.ok(badAlert.findings.some((f) => f.rule === "alert-dialog-description" && f.severity === "error"));
  assert.ok(badAlert.findings.some((f) => f.rule === "alert-dialog-confirm-label" && f.severity === "error"));
  const goodAlert = callTool("check_accessibility", {
    component: "alert-dialog",
    config: { props: { title: "Delete?", description: "Cannot be undone.", confirmLabel: "Delete project" } },
  });
  assert.equal(goodAlert.ok, true);

  const badContext = callTool("check_accessibility", {
    component: "context-menu", snippet: "<ContextMenu><ContextMenuContent /></ContextMenu>",
  });
  assert.ok(badContext.findings.some((f) => f.rule === "context-menu-label" && f.severity === "error"));
  const badMenubar = callTool("check_accessibility", {
    component: "menubar", snippet: "<Menubar />",
  });
  assert.ok(badMenubar.findings.some((f) => f.rule === "menubar-menus" && f.severity === "error"));
  const goodNav = callTool("check_accessibility", {
    component: "navigation-menu",
    snippet: '<NavigationMenu label="Main"><NavigationMenuLink href="/" active>Home</NavigationMenuLink></NavigationMenu>',
  });
  assert.equal(goodNav.ok, true);
  const badToggle = callTool("check_accessibility", {
    component: "toggle-group", snippet: "<ToggleGroup><ToggleGroupItem value=\"left\">Left</ToggleGroupItem></ToggleGroup>",
  });
  assert.ok(badToggle.findings.some((f) => f.rule === "toggle-group-label" && f.severity === "error"));
  const goodToggle = callTool("check_accessibility", {
    component: "toggle-group",
    snippet: '<ToggleGroup label="Alignment"><ToggleGroupItem value="left">Left</ToggleGroupItem></ToggleGroup>',
  });
  assert.equal(goodToggle.ok, true);
});

test("agent/chat primitives: get_component spec and accessibility checks", () => {
  const trace = callTool("get_component", { name: "trace", framework: "react" });
  assert.equal(trace.spec.name, "trace");
  assert.equal(trace.importLine, 'import { Trace } from "@steadyblocks/react";');
  assert.ok(trace.cssImports.includes('import "@steadyblocks/tokens/agent-chat.css";'));
  const scrollerRn = callTool("get_component",
    { name: "message-scroller", framework: "react-native" });
  assert.equal(scrollerRn.importLine,
    'import { MessageScroller } from "@steadyblocks/react-native";');
  assert.deepEqual(scrollerRn.cssImports, []);

  const badAttachment = callTool("check_accessibility", {
    component: "attachment", snippet: "<Attachment onRemove={remove} />",
  });
  assert.ok(badAttachment.findings.some(
    (f) => f.rule === "attachment-name" && f.severity === "error"));
  const goodAttachment = callTool("check_accessibility", {
    component: "attachment",
    snippet: '<Attachment name="report.pdf" sizeBytes={1536} mimeType="application/pdf" onRemove={remove} />',
  });
  assert.equal(goodAttachment.ok, true);
  const badBubble = callTool("check_accessibility", {
    component: "bubble", snippet: "<Bubble onClick={open}>Hi</Bubble>",
  });
  assert.ok(badBubble.findings.some(
    (f) => f.rule === "bubble-interactive" && f.severity === "error"));
  const badMessage = callTool("check_accessibility", {
    component: "message", snippet: '<Message status="failed"><Bubble>Hi</Bubble></Message>',
  });
  assert.ok(badMessage.findings.some(
    (f) => f.rule === "message-author" && f.severity === "error"));
  const goodMessage = callTool("check_accessibility", {
    component: "message",
    snippet: '<Message author="You" time="10:42" dateTime="2026-12-21T10:42:00+05:30" status="read"><Bubble variant="user">Hi</Bubble></Message>',
  });
  assert.equal(goodMessage.ok, true);
  const badScroller = callTool("check_accessibility", {
    component: "message-scroller",
    snippet: "<MessageScroller showScrollButton={false}><Message author=\"Agent\" /></MessageScroller>",
  });
  assert.ok(badScroller.findings.some((f) => f.rule === "message-scroller-latest"));
  const goodScroller = callTool("check_accessibility", {
    component: "message-scroller",
    snippet: '<MessageScroller label="Support conversation" maxHeight={320}><Message author="Agent" /></MessageScroller>',
  });
  assert.equal(goodScroller.ok, true);
  const badTrace = callTool("check_accessibility", {
    component: "trace",
    config: { props: { label: "Agent trace", steps: [{ id: "a", label: "A", status: "done" }] } },
  });
  assert.ok(badTrace.findings.some(
    (f) => f.rule === "trace-step-status" && f.severity === "error"));
  const goodTrace = callTool("check_accessibility", {
    component: "trace",
    config: { props: { label: "Agent trace", steps: [{ id: "a", label: "A", status: "succeeded" }] } },
  });
  assert.equal(goodTrace.ok, true);
});

test("feedback primitives: get_component spec and accessibility checks", () => {
  const toast = callTool("get_component", { name: "toast", framework: "react" });
  assert.equal(toast.spec.name, "toast");
  assert.equal(toast.importLine, 'import { Toast } from "@steadyblocks/react";');
  assert.ok(toast.cssImports.includes('import "@steadyblocks/tokens/feedback.css";'));
  const directionRn = callTool("get_component",
    { name: "direction", framework: "react-native" });
  assert.equal(directionRn.importLine,
    'import { Direction } from "@steadyblocks/react-native";');
  assert.deepEqual(directionRn.cssImports, []);

  const badEmpty = callTool("check_accessibility", {
    component: "empty", snippet: "<Empty />",
  });
  assert.ok(badEmpty.findings.some(
    (f) => f.rule === "empty-title" && f.severity === "error"));
  const goodEmpty = callTool("check_accessibility", {
    component: "empty",
    snippet: '<Empty title="No projects yet" description="Create one." actionLabel="Create project" onAction={create} />',
  });
  assert.equal(goodEmpty.ok, true);
  const badItem = callTool("check_accessibility", {
    component: "item",
    snippet: '<ItemGroup label="Projects"><Item title="Steadyblocks" href="/w" onClick={open} /></ItemGroup>',
  });
  assert.ok(badItem.findings.some(
    (f) => f.rule === "item-interactive" && f.severity === "error"));
  const goodItem = callTool("check_accessibility", {
    component: "item",
    snippet: '<ItemGroup label="Projects"><Item title="Steadyblocks" href="/w" selected /></ItemGroup>',
  });
  assert.equal(goodItem.ok, true);
  const badMarker = callTool("check_accessibility", {
    component: "marker", snippet: '<Marker variant="success" />',
  });
  assert.ok(badMarker.findings.some(
    (f) => f.rule === "marker-label" && f.severity === "error"));
  const goodMarker = callTool("check_accessibility", {
    component: "marker", snippet: '<Marker variant="success" label="Saved" />',
  });
  assert.equal(goodMarker.ok, true);
  const badDirection = callTool("check_accessibility", {
    component: "direction", config: { props: { dir: "sideways" } },
  });
  assert.ok(badDirection.findings.some(
    (f) => f.rule === "direction-dir" && f.severity === "error"));
  const goodDirection = callTool("check_accessibility", {
    component: "direction",
    snippet: '<DirectionProvider dir="rtl" lang="ar"><p>مرحبا</p></DirectionProvider>',
  });
  assert.equal(goodDirection.ok, true);
  const badToast = callTool("check_accessibility", {
    component: "toast",
    snippet: '<Toast title="Saved" dismissLabel="x" onDismiss={close} />',
  });
  assert.ok(badToast.findings.some(
    (f) => f.rule === "toast-dismiss-label" && f.severity === "error"));
  const goodToast = callTool("check_accessibility", {
    component: "toast",
    config: { props: { title: "Project saved", variant: "success", maxToasts: 3 } },
  });
  assert.equal(goodToast.ok, true);
});

test("advanced inputs: get_component spec and accessibility checks", () => {
  const calendar = callTool("get_component", { name: "calendar", framework: "react" });
  assert.equal(calendar.spec.name, "calendar");
  assert.equal(calendar.importLine, 'import { Calendar } from "@steadyblocks/react";');
  assert.ok(calendar.cssImports.includes('import "@steadyblocks/tokens/advanced-inputs.css";'));
  const resizableRn = callTool("get_component",
    { name: "resizable", framework: "react-native" });
  assert.equal(resizableRn.importLine,
    'import { Resizable } from "@steadyblocks/react-native";');
  assert.deepEqual(resizableRn.cssImports, []);

  const badCalendar = callTool("check_accessibility", {
    component: "calendar",
    config: { props: { label: "Delivery", value: "21/12/2026", weekStartsOn: 3 } },
  });
  assert.ok(badCalendar.findings.some(
    (f) => f.rule === "calendar-value" && f.severity === "error"));
  assert.ok(badCalendar.findings.some(
    (f) => f.rule === "calendar-week-start" && f.severity === "error"));
  const goodCalendar = callTool("check_accessibility", {
    component: "calendar",
    config: { props: { label: "Delivery date", value: "2026-12-21", weekStartsOn: 1 } },
  });
  assert.equal(goodCalendar.ok, true);
  const badCarousel = callTool("check_accessibility", {
    component: "carousel", snippet: "<Carousel />",
  });
  assert.ok(badCarousel.findings.some(
    (f) => f.rule === "carousel-label" && f.severity === "error"));
  const goodCarousel = callTool("check_accessibility", {
    component: "carousel",
    config: { props: { label: "Featured", items: [{ id: "a", title: "Alpha" }] } },
  });
  assert.equal(goodCarousel.ok, true);
  const badCombobox = callTool("check_accessibility", {
    component: "combobox", snippet: "<Combobox placeholder=\"Search\" />",
  });
  assert.ok(badCombobox.findings.some(
    (f) => f.rule === "combobox-label" && f.severity === "error"));
  const goodCombobox = callTool("check_accessibility", {
    component: "combobox",
    config: { props: {
      label: "Framework", emptyText: "No frameworks match",
      options: [{ value: "react", label: "React" }],
    } },
  });
  assert.equal(goodCombobox.ok, true);
  const badCommand = callTool("check_accessibility", {
    component: "command", snippet: "<Command />",
  });
  assert.ok(badCommand.findings.some(
    (f) => f.rule === "command-title" && f.severity === "error"));
  const goodCommand = callTool("check_accessibility", {
    component: "command",
    config: { props: {
      title: "Command palette", triggerLabel: "Open command palette",
      items: [{ id: "new", label: "Create project" }],
    } },
  });
  assert.equal(goodCommand.ok, true);
  const badResizable = callTool("check_accessibility", {
    component: "resizable",
    config: { props: { label: "Layout", direction: "diagonal", panels: [] } },
  });
  assert.ok(badResizable.findings.some(
    (f) => f.rule === "resizable-direction" && f.severity === "error"));
  const goodResizable = callTool("check_accessibility", {
    component: "resizable",
    config: { props: {
      label: "Editor layout", direction: "horizontal",
      panels: [{ id: "side", label: "Sidebar", minSize: 15 },
        { id: "main", label: "Editor" }],
    } },
  });
  assert.equal(goodResizable.ok, true);
});

test("final components: get_component spec and accessibility checks", () => {
  const chart = callTool("get_component", { name: "chart", framework: "react" });
  assert.equal(chart.spec.name, "chart");
  assert.equal(chart.importLine, 'import { Chart } from "@steadyblocks/react";');
  assert.ok(chart.cssImports.includes('import "@steadyblocks/tokens/final-components.css";'));
  const sidebarRn = callTool("get_component",
    { name: "sidebar", framework: "react-native" });
  assert.equal(sidebarRn.importLine,
    'import { Sidebar } from "@steadyblocks/react-native";');
  assert.deepEqual(sidebarRn.cssImports, []);

  const badChart = callTool("check_accessibility", {
    component: "chart",
    config: { props: { data: [{ label: "A", value: "42" }], type: "pie" } },
  });
  assert.ok(badChart.findings.some(
    (f) => f.rule === "chart-title" && f.severity === "error"));
  assert.ok(badChart.findings.some(
    (f) => f.rule === "chart-data" && f.severity === "error"));
  assert.ok(badChart.findings.some(
    (f) => f.rule === "chart-type" && f.severity === "error"));
  const goodChart = callTool("check_accessibility", {
    component: "chart",
    config: { props: {
      title: "Signups", unit: "signups", type: "bar",
      data: [{ label: "Week 1", value: 42 }],
    } },
  });
  assert.equal(goodChart.ok, true);
  const badCode = callTool("check_accessibility", {
    component: "code-block", snippet: "<CodeBlock />",
  });
  assert.ok(badCode.findings.some(
    (f) => f.rule === "code-block-code" && f.severity === "error"));
  const badTable = callTool("check_accessibility", {
    component: "data-table", snippet: "<DataTable />",
  });
  assert.ok(badTable.findings.some(
    (f) => f.rule === "data-table-label" && f.severity === "error"));
  const badDate = callTool("check_accessibility", {
    component: "date-picker",
    config: { props: { label: "Delivery", value: "21/12/2026", min: "2027-01-01", max: "2026-01-01" } },
  });
  assert.ok(badDate.findings.some(
    (f) => f.rule === "date-picker-value" && f.severity === "error"));
  assert.ok(badDate.findings.some(
    (f) => f.rule === "date-picker-range" && f.severity === "error"));
  const badQuestionnaire = callTool("check_accessibility", {
    component: "questionnaire",
    config: { props: {
      title: "Onboarding",
      questions: [{ id: "role", label: "Role?", type: "single", options: [{ value: "dev", label: "Dev" }] }],
    } },
  });
  assert.ok(badQuestionnaire.findings.some(
    (f) => f.rule === "questionnaire-options" && f.severity === "error"));
  const badSidebar = callTool("check_accessibility", {
    component: "sidebar",
    config: { props: {
      label: "Primary",
      groups: [{ id: "main", items: [
        { id: "a", label: "A", current: true },
        { id: "b", label: "B", current: true },
      ] }],
    } },
  });
  assert.ok(badSidebar.findings.some(
    (f) => f.rule === "sidebar-current" && f.severity === "error"));
  const goodSidebar = callTool("check_accessibility", {
    component: "sidebar",
    config: { props: {
      label: "Primary",
      groups: [{ id: "main", items: [{ id: "a", label: "A", current: true }] }],
    } },
  });
  assert.equal(goodSidebar.ok, true);
});
test("get_tokens customTheme validates and exports a bring-your-own palette", () => {
  const t = callTool("get_tokens", { customTheme: { name: "Acme", base: "harbour", light: { accent: "#0b5e7e" } } });
  assert.equal(t.palette, "acme"); assert.equal(t.custom, true);
  assert.equal(t.validation.receipts.length, 30);
  assert.match(t.css, /data-sb-palette="acme"/);
  assert.equal(t.json.acme.light.accent.$value, "#0b5e7e");
  const bad = callTool("get_tokens", { customTheme: { light: { text: "#eeeeee" } } });
  assert.equal(bad.validation.pass, false);
  assert.throws(() => callTool("get_tokens", { customTheme: { light: { accent: "blue" } } }), /Invalid colour/);
});
