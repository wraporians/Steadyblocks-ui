import { test } from "node:test";
import assert from "node:assert/strict";
import { getNativeTokens } from "@steadyblocks/tokens";
import {
  checkColors, checkboxAccessibilityState, checkboxMetrics, radioColors,
  switchColors, switchMetrics, textareaMetrics,
} from "../dist/logic.js";

test("checkbox/radio/switch colours come from native tokens", () => {
  const t = getNativeTokens("comfort-sage", "light");
  assert.equal(checkColors(true, t).backgroundColor, t.accent);
  assert.equal(checkColors(true, t).color, t.onAccent);
  assert.equal(checkColors(false, t).backgroundColor, t.surfaceRaised);
  assert.equal(checkColors(false, t).borderColor, t.muted);
  assert.equal(radioColors(true, t).borderColor, t.accent);
  assert.equal(radioColors(false, t).borderColor, t.muted);
  const dark = getNativeTokens("ocean-depth", "dark");
  assert.equal(switchColors(dark).trackTrue, dark.accent);
  assert.equal(switchColors(dark).thumb, dark.surfaceRaised);
});

test("form metrics and checkbox accessibilityState", () => {
  assert.deepEqual(checkboxMetrics.md, { box: 22, fontSize: 14 });
  assert.equal(switchMetrics.md.scale, 1);
  assert.equal(textareaMetrics.md.lineHeight, 22);
  assert.deepEqual(checkboxAccessibilityState(true), { checked: true, disabled: false });
  assert.deepEqual(checkboxAccessibilityState(false, true, true), { checked: "mixed", disabled: true });
});
