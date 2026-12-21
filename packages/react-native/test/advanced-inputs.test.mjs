import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advancedInputAccessibilityState, advancedInputMetrics, calendarDayColors,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("advanced-input pressable targets are >=44dp", () => {
  assert.ok(advancedInputMetrics.dayMinHeight >= 44);
  assert.ok(advancedInputMetrics.dayMinWidth >= 44);
  assert.ok(advancedInputMetrics.controlMinHeight >= 44);
  assert.ok(advancedInputMetrics.optionMinHeight >= 44);
  assert.ok(advancedInputMetrics.handleMinWidth >= 44);
  assert.ok(advancedInputMetrics.handleMinHeight >= 44);
});

test("advanced-input accessibility state and day colours from tokens", () => {
  const tokens = getNativeTokens();
  assert.deepEqual(advancedInputAccessibilityState(true, false),
    { selected: true, disabled: false });
  assert.deepEqual(advancedInputAccessibilityState(undefined, true),
    { selected: false, disabled: true });
  const selected = calendarDayColors({ selected: true }, tokens);
  assert.equal(selected.backgroundColor, tokens.accent);
  assert.equal(selected.color, tokens.onAccent);
  const today = calendarDayColors({ today: true }, tokens);
  assert.equal(today.borderColor, tokens.accent);
  const outside = calendarDayColors({ outsideMonth: true }, tokens);
  assert.equal(outside.color, tokens.muted);
});
