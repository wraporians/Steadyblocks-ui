import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dataMetrics, dataTriggerAccessibilityState, dropdownMenuItemColor,
  paginationAccessibilityState, paginationLinkColors, paginationMetrics,
  scrollAreaDirection, selectMetrics, selectOptionAccessibilityState, tableMetrics,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("data targets are >=44dp where pressable", () => {
  assert.ok(dataMetrics.menuTriggerMinHeight >= 44);
  assert.ok(dataMetrics.menuItemMinHeight >= 44);
  assert.ok(dataMetrics.selectOptionMinHeight >= 44);
  assert.ok(dataMetrics.paginationMinHeight >= 44);
  assert.ok(selectMetrics.md.minHeight >= 44);
  assert.ok(selectMetrics.sm.minHeight + selectMetrics.sm.hitSlop * 2 >= 44);
  assert.ok(paginationMetrics.md.minHeight >= 44);
  assert.ok(paginationMetrics.sm.minHeight + paginationMetrics.sm.hitSlop * 2 >= 44);
  assert.ok(tableMetrics.md.paddingVertical >= 12);
});

test("dropdown menu + select accessibility state and colours", () => {
  const tokens = getNativeTokens();
  assert.deepEqual(dataTriggerAccessibilityState(true), { expanded: true, disabled: false });
  assert.deepEqual(dataTriggerAccessibilityState(false, true), { expanded: false, disabled: true });
  assert.deepEqual(selectOptionAccessibilityState(true),
    { checked: true, selected: true, disabled: false });
  assert.equal(dropdownMenuItemColor("destructive", tokens), tokens.danger);
  assert.equal(dropdownMenuItemColor("default", tokens), tokens.text);
});

test("pagination colours/state and scroll direction", () => {
  const tokens = getNativeTokens();
  assert.equal(paginationLinkColors(true, tokens).backgroundColor, tokens.accent);
  assert.equal(paginationLinkColors(true, tokens).color, tokens.onAccent);
  assert.equal(paginationLinkColors(false, tokens).color, tokens.text);
  assert.deepEqual(paginationAccessibilityState(true),
    { selected: true, disabled: false });
  assert.deepEqual(scrollAreaDirection("vertical"), {
    horizontal: false,
    showsHorizontalScrollIndicator: false,
    showsVerticalScrollIndicator: true,
  });
  assert.equal(scrollAreaDirection("horizontal").horizontal, true);
  assert.equal(scrollAreaDirection("both").showsHorizontalScrollIndicator, true);
});
