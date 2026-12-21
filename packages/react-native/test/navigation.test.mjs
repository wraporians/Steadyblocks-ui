import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alertDialogActionColors, menubarMetrics, navigationMenuItemColor, navigationMetrics,
  navigationTriggerAccessibilityState, toggleGroupAccessibilityState, toggleGroupItemColors,
  toggleGroupMetrics,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("navigation targets are >=44dp where pressable", () => {
  assert.ok(navigationMetrics.triggerMinHeight >= 44);
  assert.ok(navigationMetrics.menuItemMinHeight >= 44);
  assert.ok(navigationMetrics.linkMinHeight >= 44);
  assert.ok(menubarMetrics.md.minHeight >= 44);
  assert.ok(menubarMetrics.sm.minHeight + menubarMetrics.sm.hitSlop * 2 >= 44);
  assert.ok(toggleGroupMetrics.md.minHeight >= 44);
  assert.ok(toggleGroupMetrics.sm.minHeight + toggleGroupMetrics.sm.hitSlop * 2 >= 44);
});

test("alert dialog + menu item colours and trigger state", () => {
  const tokens = getNativeTokens();
  assert.equal(alertDialogActionColors("destructive", tokens).backgroundColor, tokens.danger);
  assert.equal(alertDialogActionColors("destructive", tokens).color, tokens.onDanger);
  assert.equal(alertDialogActionColors("default", tokens).backgroundColor, tokens.accent);
  assert.equal(navigationMenuItemColor("destructive", tokens), tokens.danger);
  assert.equal(navigationMenuItemColor("default", tokens), tokens.text);
  assert.deepEqual(navigationTriggerAccessibilityState(true),
    { expanded: true, disabled: false });
  assert.deepEqual(navigationTriggerAccessibilityState(false, true),
    { expanded: false, disabled: true });
});

test("toggle group pressed colours and selected state", () => {
  const tokens = getNativeTokens();
  assert.equal(toggleGroupItemColors("default", true, tokens).backgroundColor, tokens.accent);
  assert.equal(toggleGroupItemColors("default", true, tokens).color, tokens.onAccent);
  assert.equal(toggleGroupItemColors("outline", false, tokens).borderColor, tokens.border);
  assert.equal(toggleGroupItemColors("default", false, tokens).backgroundColor, "transparent");
  assert.deepEqual(toggleGroupAccessibilityState(true),
    { selected: true, disabled: false });
  assert.deepEqual(toggleGroupAccessibilityState(false, true),
    { selected: false, disabled: true });
});
