import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alertDialogSpec, alertDialogClassName, alertDialogContentClassName,
  alertDialogActionClassName, alertDialogSizes, alertDialogIssues,
  contextMenuSpec, contextMenuClassName, contextMenuItemClassName,
  contextMenuNextIndex, contextMenuTypeaheadIndex,
  menubarSpec, menubarClassName, menubarSizes, menubarNextIndex,
  menubarMenuNextIndex, menubarTypeaheadIndex,
  navigationMenuSpec, navigationMenuClassName, navigationMenuLinkClassName,
  navigationMenuOrientations, navigationMenuNextIndex,
  toggleGroupSpec, toggleGroupClassName, toggleGroupTypes, toggleGroupSizes,
  toggleGroupNextValue, toggleGroupNextIndex,
} from "../dist/index.js";

test("navigation specs carry agent rules with package-root imports", () => {
  for (const spec of [alertDialogSpec, contextMenuSpec, menubarSpec,
    navigationMenuSpec, toggleGroupSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
  }
  assert.ok(alertDialogSpec.aria.role.includes("alertdialog"));
  assert.ok(contextMenuSpec.aria.role.includes("menuitem"));
  assert.ok(menubarSpec.aria.role.includes("menubar"));
  assert.ok(navigationMenuSpec.aria["aria-current"].includes("page"));
  assert.ok(toggleGroupSpec.aria["aria-pressed"].includes("selected"));
});

test("alert dialog sizes, classes and copy issues", () => {
  assert.deepEqual([...alertDialogSizes], ["sm", "md", "lg"]);
  assert.equal(alertDialogClassName(), "sb-alert-dialog");
  assert.ok(alertDialogContentClassName("sm", "destructive").includes("--destructive"));
  assert.ok(alertDialogActionClassName("destructive").includes("--destructive"));
  assert.deepEqual(alertDialogIssues({
    title: "Delete project?", description: "Cannot be undone.",
    confirmLabel: "Delete project",
  }), []);
  assert.ok(alertDialogIssues({}).length >= 3);
  assert.ok(alertDialogIssues({
    title: "Sure?", description: "Really.", confirmLabel: "OK",
  })[0].includes("generic"));
  assert.ok(alertDialogIssues({
    title: "Sure?", description: "Really.", confirmLabel: "Yes", cancelLabel: " ",
  }).length >= 2);
});

test("context menu reuses menu navigation and type-ahead", () => {
  const items = [
    { label: "Rename" }, { label: "Duplicate", disabled: true },
    { label: "Archive" }, { label: "Delete" },
  ];
  assert.equal(contextMenuClassName(), "sb-context-menu");
  assert.ok(contextMenuItemClassName("destructive").includes("--destructive"));
  assert.equal(contextMenuNextIndex(items, 0, "ArrowDown"), 2);
  assert.equal(contextMenuNextIndex(items, 3, "ArrowDown"), 0);
  assert.equal(contextMenuNextIndex(items, 0, "End"), 3);
  assert.equal(contextMenuTypeaheadIndex(items, 0, "de"), 3);
});

test("menubar trigger navigation wraps and skips disabled", () => {
  const triggers = [{ label: "File" }, { label: "Edit", disabled: true }, { label: "View" }];
  assert.deepEqual([...menubarSizes], ["sm", "md", "lg"]);
  assert.equal(menubarClassName(), "sb-menubar sb-menubar--md");
  assert.equal(menubarNextIndex(triggers, 0, "ArrowRight"), 2);
  assert.equal(menubarNextIndex(triggers, 2, "ArrowRight"), 0);
  assert.equal(menubarNextIndex(triggers, 0, "ArrowLeft"), 2);
  assert.equal(menubarNextIndex(triggers, 2, "Home"), 0);
  assert.equal(menubarNextIndex([{ disabled: true }], -1, "ArrowRight"), -1);
  assert.equal(menubarMenuNextIndex(triggers, 0, "ArrowDown"), 2);
  assert.equal(menubarTypeaheadIndex(triggers, 0, "vi"), 2);
});

test("navigation menu orientations and trigger navigation", () => {
  const triggers = [{ label: "Products" }, { label: "Docs", disabled: true }, { label: "Company" }];
  assert.deepEqual([...navigationMenuOrientations], ["horizontal", "vertical"]);
  assert.equal(navigationMenuClassName(), "sb-navigation-menu sb-navigation-menu--horizontal");
  assert.ok(navigationMenuLinkClassName(true).includes("--active"));
  assert.equal(navigationMenuNextIndex(triggers, 0, "ArrowRight"), 2);
  assert.equal(navigationMenuNextIndex(triggers, 0, "ArrowDown", "vertical"), 2);
  assert.equal(navigationMenuNextIndex(triggers, 2, "ArrowUp", "vertical"), 0);
  assert.equal(navigationMenuNextIndex(triggers, 0, "ArrowDown"), 0);
});

test("toggle group value transitions and roving index", () => {
  assert.deepEqual([...toggleGroupTypes], ["single", "multiple"]);
  assert.deepEqual([...toggleGroupSizes], ["sm", "md", "lg"]);
  assert.ok(toggleGroupClassName("outline", "sm", "vertical").includes("--vertical"));
  assert.deepEqual(toggleGroupNextValue([], "left", "single"), ["left"]);
  assert.deepEqual(toggleGroupNextValue(["left"], "center", "single"), ["center"]);
  assert.deepEqual(toggleGroupNextValue(["left"], "left", "single"), []);
  assert.deepEqual(toggleGroupNextValue(["bold"], "italic", "multiple"), ["bold", "italic"]);
  assert.deepEqual(toggleGroupNextValue(["bold", "italic"], "bold", "multiple"), ["italic"]);
  const items = [{ label: "Left" }, { label: "Center", disabled: true }, { label: "Right" }];
  assert.equal(toggleGroupNextIndex(items, 0, "ArrowRight"), 2);
  assert.equal(toggleGroupNextIndex(items, 0, "ArrowDown", "vertical"), 2);
  assert.equal(toggleGroupNextIndex(items, 2, "Home"), 0);
});
