import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formAdvancedMetrics, inputGroupMetrics, nativeSelectMetrics,
  nativeSelectOptionAccessibilityState, nativeSelectTriggerAccessibilityState,
  sliderAccessibilityActions, sliderAccessibilityValue, sliderActionValue,
  sliderMetrics, sliderValueFromRatio,
} from "../dist/logic.js";

test("advanced form targets are >=44dp where pressable/adjustable", () => {
  assert.ok(formAdvancedMetrics.addonMinHeight >= 44);
  assert.ok(formAdvancedMetrics.otpSegmentWidth >= 44);
  assert.ok(formAdvancedMetrics.otpSegmentHeight >= 44);
  assert.ok(formAdvancedMetrics.selectTriggerMinHeight >= 44);
  assert.ok(formAdvancedMetrics.selectOptionMinHeight >= 44);
  assert.ok(formAdvancedMetrics.sliderMinHeight >= 44);
  assert.ok(inputGroupMetrics.md.minHeight >= 44);
  assert.ok(nativeSelectMetrics.md.minHeight >= 44);
  assert.ok(sliderMetrics.md.minHeight >= 44);
  assert.ok(sliderMetrics.lg.minHeight >= 44);
});

test("slider adjustable value, actions and tap ratio", () => {
  assert.deepEqual(sliderAccessibilityValue(40, 0, 100, 1, "%"), { min: 0, max: 100, now: 40, text: "40%" });
  assert.equal(sliderAccessibilityValue(140).now, 100);
  assert.equal(sliderAccessibilityValue(22.5, 16, 30, 0.5, "°C").text, "22.5°C");
  assert.deepEqual(sliderAccessibilityActions().map((a) => a.name), ["increment", "decrement"]);
  assert.deepEqual(sliderAccessibilityActions(true), []);
  assert.equal(sliderActionValue(40, "increment", 0, 100, 5), 45);
  assert.equal(sliderActionValue(40, "decrement", 0, 100, 5), 35);
  assert.equal(sliderActionValue(40, "activate"), undefined);
  assert.equal(sliderValueFromRatio(0.5), 50);
  assert.equal(sliderValueFromRatio(2), 100);
  assert.equal(sliderValueFromRatio(Number.NaN), 0);
});

test("native select trigger/option accessibility state", () => {
  assert.deepEqual(nativeSelectTriggerAccessibilityState(true), { expanded: true, disabled: false });
  assert.deepEqual(nativeSelectTriggerAccessibilityState(false, true), { expanded: false, disabled: true });
  assert.deepEqual(nativeSelectOptionAccessibilityState(true), { checked: true, selected: true, disabled: false });
  assert.deepEqual(nativeSelectOptionAccessibilityState(false, true), { checked: false, selected: false, disabled: true });
});
