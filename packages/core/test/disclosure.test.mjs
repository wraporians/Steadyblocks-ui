import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alertSpec, alertClassName, alertVariants, alertRole, alertIcon,
  accordionSpec, accordionClassName, accordionTypes, accordionOpenValues, nextAccordionValue,
  collapsibleSpec, collapsibleClassName,
  tabsSpec, tabsClassName, tabsOrientations, tabsActivationModes, nextTabValue,
  toggleSpec, toggleClassName, toggleVariants, toggleSizes,
} from "../dist/index.js";

test("disclosure specs carry agent rules with package-root imports", () => {
  for (const spec of [alertSpec, accordionSpec, collapsibleSpec, tabsSpec, toggleSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.states.length > 1, spec.name);
    assert.ok(spec.keyboard.length >= 1, spec.name);
  }
  assert.ok(alertSpec.aria.role.includes("alert"));
  assert.ok(accordionSpec.aria.trigger.includes("aria-expanded"));
  assert.ok(collapsibleSpec.aria.content.includes("aria-labelledby"));
  assert.ok(tabsSpec.keyboard.some((k) => k.includes("Home/End")));
  assert.ok(toggleSpec.aria.role.includes("aria-pressed"));
});

test("class names cover variants, sizes and orientations", () => {
  for (const v of alertVariants) assert.ok(alertClassName(v).includes(`sb-alert--${v}`));
  assert.equal(accordionClassName(), "sb-accordion");
  assert.deepEqual([...accordionTypes], ["single", "multiple"]);
  assert.equal(collapsibleClassName(), "sb-collapsible");
  for (const o of tabsOrientations) assert.ok(tabsClassName(o).includes(`sb-tabs--${o}`));
  assert.deepEqual([...tabsActivationModes], ["automatic", "manual"]);
  for (const v of toggleVariants) for (const s of toggleSizes) {
    assert.ok(toggleClassName(v, s).includes(`sb-toggle--${v}`));
    assert.ok(toggleClassName(v, s).includes(`sb-toggle--${s}`));
  }
});

test("alert role and icon follow variant urgency", () => {
  assert.equal(alertRole("danger"), "alert");
  assert.equal(alertRole("warning"), "alert");
  assert.equal(alertRole("info"), "status");
  assert.equal(alertRole("success"), "status");
  assert.equal(alertRole(), "status");
  assert.notEqual(alertIcon("danger"), alertIcon("success"));
});

test("accordion next value: single, collapsible, multiple", () => {
  assert.deepEqual(accordionOpenValues(undefined), []);
  assert.deepEqual(accordionOpenValues("a"), ["a"]);
  assert.equal(nextAccordionValue("single", undefined, "a"), "a");
  assert.equal(nextAccordionValue("single", "a", "b"), "b");
  assert.equal(nextAccordionValue("single", "a", "a"), undefined);
  assert.equal(nextAccordionValue("single", "a", "a", false), "a");
  assert.deepEqual(nextAccordionValue("multiple", ["a"], "b"), ["a", "b"]);
  assert.deepEqual(nextAccordionValue("multiple", ["a", "b"], "a"), ["b"]);
});

test("tabs keyboard: arrows wrap and skip disabled, Home/End, orientation", () => {
  const tabs = [{ value: "a" }, { value: "b", disabled: true }, { value: "c" }];
  assert.equal(nextTabValue(tabs, "a", "ArrowRight"), "c");
  assert.equal(nextTabValue(tabs, "c", "ArrowRight"), "a");
  assert.equal(nextTabValue(tabs, "a", "ArrowLeft"), "c");
  assert.equal(nextTabValue(tabs, "c", "Home"), "a");
  assert.equal(nextTabValue(tabs, "a", "End"), "c");
  assert.equal(nextTabValue(tabs, "a", "ArrowDown"), null);
  assert.equal(nextTabValue(tabs, "a", "ArrowDown", "vertical"), "c");
  assert.equal(nextTabValue(tabs, "a", "ArrowRight", "vertical"), null);
  assert.equal(nextTabValue(tabs, "a", "Enter"), null);
  assert.equal(nextTabValue([{ value: "x", disabled: true }], "x", "ArrowRight"), null);
});
