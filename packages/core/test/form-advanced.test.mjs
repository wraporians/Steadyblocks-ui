import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fieldSpec, fieldIds, fieldClassName, fieldOrientations,
  inputGroupSpec, inputGroupClassName, inputGroupAddonClassName, inputGroupSizes,
  inputOTPSpec, inputOTPLength, sanitiseInputOTP, inputOTPSegments, inputOTPComplete,
  inputOTPActiveIndex, inputOTPClassName, inputOTPSegmentClassName,
  nativeSelectSpec, nativeSelectClassName, nativeSelectSizes, nativeSelectOptionIssues,
  nativeSelectPlaceholderOption, nativeSelectValueIsValid,
  sliderSpec, sliderClassName, sliderSizes, sliderRange, clampSliderValue,
  sliderPercent, sliderStepValue, sliderValueText,
} from "../dist/index.js";

test("advanced form specs carry agent rules with package-root imports", () => {
  for (const spec of [fieldSpec, inputGroupSpec, inputOTPSpec, nativeSelectSpec, sliderSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
  }
  assert.ok(fieldSpec.aria["aria-describedby"].includes("description"));
  assert.ok(inputGroupSpec.aria.addon.includes("aria-hidden"));
  assert.ok(inputOTPSpec.aria.input.includes("one-time-code"));
  assert.ok(inputOTPSpec.aria.segments.includes("aria-hidden"));
  assert.ok(nativeSelectSpec.aria.role.includes("native <select>"));
  assert.ok(sliderSpec.keyboard.some((k) => k.includes("Home/End")));
});

test("field ids wire description/error and preserve existing describedby", () => {
  assert.deepEqual([...fieldOrientations], ["vertical", "horizontal"]);
  const ids = fieldIds("email", { description: true, error: true, describedBy: "hint" });
  assert.equal(ids.labelId, "email-label");
  assert.equal(ids.descriptionId, "email-description");
  assert.equal(ids.errorId, "email-error");
  assert.equal(ids.describedBy, "hint email-description email-error");
  assert.equal(fieldIds("email").describedBy, undefined);
  assert.equal(fieldClassName(), "sb-field sb-field--vertical");
  assert.ok(fieldClassName("horizontal").includes("sb-field--horizontal"));
});

test("input group class names cover sizes and addon positions", () => {
  assert.deepEqual([...inputGroupSizes], ["sm", "md", "lg"]);
  assert.equal(inputGroupClassName(), "sb-input-group sb-input-group--md");
  assert.ok(inputGroupAddonClassName("end").includes("sb-input-group__addon--end"));
});

test("input otp sanitise, segments, complete, active index", () => {
  assert.equal(inputOTPLength(), 6);
  assert.equal(inputOTPLength(2), 4);
  assert.equal(inputOTPLength(99), 10);
  assert.equal(inputOTPLength(Number.NaN), 6);
  assert.equal(sanitiseInputOTP("123 456"), "123456");
  assert.equal(sanitiseInputOTP("code: 12-34-56!"), "123456");
  assert.equal(sanitiseInputOTP("12345678", 6), "123456");
  assert.deepEqual(inputOTPSegments("123", 6), ["1", "2", "3", "", "", ""]);
  assert.equal(inputOTPComplete("123456"), true);
  assert.equal(inputOTPComplete("12345"), false);
  assert.equal(inputOTPActiveIndex("123"), 3);
  assert.equal(inputOTPActiveIndex("123456"), -1);
  assert.equal(inputOTPClassName(), "sb-input-otp");
  assert.ok(inputOTPSegmentClassName({ filled: true, active: true }).includes("--active"));
});

test("native select option validation and placeholder handling", () => {
  assert.deepEqual([...nativeSelectSizes], ["sm", "md", "lg"]);
  assert.equal(nativeSelectClassName("lg"), "sb-native-select sb-native-select--lg");
  assert.deepEqual(nativeSelectOptionIssues([{ value: "in", label: "India" }]), []);
  assert.ok(nativeSelectOptionIssues([]).length === 1);
  assert.ok(nativeSelectOptionIssues([{ value: "in", label: " " }])[0].includes("blank label"));
  assert.ok(nativeSelectOptionIssues([
    { value: "in", label: "India" }, { value: "in", label: "India again" },
  ])[0].includes("Duplicate"));
  assert.deepEqual(nativeSelectPlaceholderOption("Choose", true), { value: "", label: "Choose", disabled: true });
  assert.deepEqual(nativeSelectPlaceholderOption("Choose"), { value: "", label: "Choose", disabled: false });
  assert.equal(nativeSelectValueIsValid("", [{ value: "in", label: "India" }]), true);
  assert.equal(nativeSelectValueIsValid("xx", [{ value: "in", label: "India" }]), false);
});

test("slider clamp, snap, percent, step and value text", () => {
  assert.deepEqual([...sliderSizes], ["sm", "md", "lg"]);
  assert.equal(sliderClassName(), "sb-slider sb-slider--md");
  assert.deepEqual(sliderRange(), { min: 0, max: 100, step: 1 });
  assert.deepEqual(sliderRange(10, 5, 0), { min: 10, max: 11, step: 1 });
  assert.equal(clampSliderValue(140), 100);
  assert.equal(clampSliderValue(-5), 0);
  assert.equal(clampSliderValue(42, 0, 100, 10), 40);
  assert.equal(clampSliderValue(22.26, 16, 30, 0.5), 22.5);
  assert.equal(clampSliderValue(undefined), 0);
  assert.equal(sliderPercent(25), 25);
  assert.equal(sliderPercent(15, 10, 20), 50);
  assert.equal(sliderStepValue(40, 1, 0, 100, 5), 45);
  assert.equal(sliderStepValue(0, -1), 0);
  assert.equal(sliderStepValue(100, 1), 100);
  assert.equal(sliderValueText(40, "%"), "40%");
});
