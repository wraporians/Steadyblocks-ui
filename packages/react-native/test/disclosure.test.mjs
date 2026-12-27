import { test } from "node:test";
import assert from "node:assert/strict";
import { getNativeTokens } from "@steadyblocks/tokens";
import {
  alertColors, alertLiveRegion, expandedAccessibilityState, tabAccessibilityState,
  toggleAccessibilityState, toggleColors, toggleMetrics,
} from "../dist/logic.js";

test("alert colours and live region follow variant urgency", () => {
  const t = getNativeTokens("comfort-sage", "light");
  assert.equal(alertColors("danger", t).borderColor, t.danger);
  assert.equal(alertColors("danger", t).iconColor, t.onDanger);
  assert.equal(alertColors("success", t).iconBackgroundColor, t.success);
  assert.equal(alertColors("info", t).borderColor, t.accent);
  assert.equal(alertLiveRegion("warning"), "assertive");
  assert.equal(alertLiveRegion("danger"), "assertive");
  assert.equal(alertLiveRegion("info"), "polite");
  assert.equal(alertLiveRegion("success"), "polite");
});

test("toggle colours, metrics and selected accessibilityState", () => {
  const t = getNativeTokens("ocean-depth", "dark");
  assert.equal(toggleColors("default", true, t).backgroundColor, t.accent);
  assert.equal(toggleColors("default", true, t).color, t.onAccent);
  assert.equal(toggleColors("outline", false, t).borderColor, t.border);
  assert.equal(toggleColors("ghost", false, t).backgroundColor, "transparent");
  assert.equal(toggleMetrics.md.minHeight, 44);
  assert.equal(toggleMetrics.sm.hitSlop, 4);
  assert.deepEqual(toggleAccessibilityState(true), { selected: true, disabled: false });
  assert.deepEqual(toggleAccessibilityState(false, true), { selected: false, disabled: true });
});

test("disclosure and tab accessibilityState", () => {
  assert.deepEqual(expandedAccessibilityState(true), { expanded: true, disabled: false });
  assert.deepEqual(expandedAccessibilityState(false, true), { expanded: false, disabled: true });
  assert.deepEqual(tabAccessibilityState(true), { selected: true, disabled: false });
  assert.deepEqual(tabAccessibilityState(false, true), { selected: false, disabled: true });
});
