import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chartBarColors, finalComponentAccessibilityState,
  finalComponentCheckedState, finalComponentMetrics, sidebarItemColors,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("final-component pressable targets are >=44dp", () => {
  assert.ok(finalComponentMetrics.controlMinHeight >= 44);
  assert.ok(finalComponentMetrics.controlMinWidth >= 44);
  assert.ok(finalComponentMetrics.optionMinHeight >= 44);
  assert.ok(finalComponentMetrics.itemMinHeight >= 44);
});

test("final-component accessibility state and colours from tokens", () => {
  const tokens = getNativeTokens();
  assert.deepEqual(finalComponentAccessibilityState(true, false),
    { selected: true, disabled: false });
  assert.deepEqual(finalComponentCheckedState(undefined, true),
    { checked: false, disabled: true });
  const bar = chartBarColors(tokens);
  assert.equal(bar.barColor, tokens.accent);
  assert.equal(bar.trackColor, tokens.surface);
  const current = sidebarItemColors(true, tokens);
  assert.equal(current.borderColor, tokens.accent);
  assert.equal(current.backgroundColor, tokens.surfaceRaised);
  const plain = sidebarItemColors(false, tokens);
  assert.equal(plain.backgroundColor, "transparent");
});
