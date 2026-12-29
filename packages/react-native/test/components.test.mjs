import { test } from "node:test";
import assert from "node:assert/strict";
import { getComfortTokens, getNativeTokens, paletteNames } from "@steadyblocks/tokens";
import {
  buttonAccessibilityState, buttonColors, buttonMetrics, comfortControlMetrics,
  cardColors, inputAccessibilityHint, inputBorderColor, inputMetrics,
} from "../dist/logic.js";

// SSR-safe unit tests: the pure logic layer has no react-native imports,
// so these run in plain Node. On-device rendering is preview-gated (Expo).

test("button variant colours come from semantic tokens in both modes", () => {
  for (const mode of ["light", "dark"]) {
    const t = getNativeTokens("comfort-sage", mode);
    assert.equal(buttonColors("primary", t).backgroundColor, t.accent);
    assert.equal(buttonColors("primary", t).color, t.onAccent);
    assert.equal(buttonColors("secondary", t).backgroundColor, t.surfaceRaised);
    assert.equal(buttonColors("ghost", t).backgroundColor, "transparent");
    assert.equal(buttonColors("danger", t).backgroundColor, t.danger);
    assert.equal(buttonColors("danger", t).color, t.onDanger);
  }
});

test("button touch targets: md/lg >= 44dp, sm reaches 44dp via hitSlop", () => {
  assert.ok(buttonMetrics.md.minHeight >= 44);
  assert.ok(buttonMetrics.lg.minHeight >= 44);
  assert.ok(buttonMetrics.sm.minHeight + buttonMetrics.sm.hitSlop * 2 >= 44);
});

test("button accessibility state: loading disables and sets busy", () => {
  assert.deepEqual(buttonAccessibilityState(false, false), { disabled: false, busy: false });
  assert.deepEqual(buttonAccessibilityState(false, true), { disabled: true, busy: true });
  assert.deepEqual(buttonAccessibilityState(true, false), { disabled: true, busy: false });
});

test("input border: error beats focus beats default; hint carries error text", () => {
  const t = getNativeTokens("ocean-depth", "dark");
  assert.equal(inputBorderColor(t, {}), t.borderStrong);
  assert.equal(inputBorderColor(t, { focused: true }), t.focus);
  assert.equal(inputBorderColor(t, { focused: true, error: "Bad" }), t.danger);
  assert.equal(inputAccessibilityHint("Work email only.", "Enter a valid email."), "Work email only. Error: Enter a valid email.");
  assert.equal(inputAccessibilityHint(undefined, undefined), undefined);
  assert.ok(inputMetrics.md.minHeight >= 44);
});

test("card colours: flat uses surface, elevated/outlined use raised", () => {
  const t = getNativeTokens("espresso", "light");
  assert.equal(cardColors("flat", t).backgroundColor, t.surface);
  assert.equal(cardColors("flat", t).borderColor, "transparent");
  assert.equal(cardColors("elevated", t).backgroundColor, t.surfaceRaised);
  assert.equal(cardColors("outlined", t).borderColor, t.border);
});

test("native tokens exist for all 16 palettes (4 curated + 12 deprecated/alias), plain JS hex values", () => {
  assert.equal(paletteNames.length, 16);
  for (const name of paletteNames) {
    for (const mode of ["light", "dark"]) {
      const t = getNativeTokens(name, mode);
      for (const key of ["surface", "surfaceRaised", "text", "muted", "border", "accent", "onAccent", "focus", "danger", "onDanger"]) {
        assert.match(t[key], /^#[0-9a-f]{6}$/i, `${name}/${mode} ${key}`);
      }
    }
  }
});

test("comfort metrics: density/text-size scale controls, touch target stays >=44dp", () => {
  const compact = comfortControlMetrics("md", getComfortTokens({ density: "compact" }));
  assert.equal(compact.minHeight, 36);
  assert.ok(compact.minHeight + compact.hitSlop * 2 >= 44);
  const spacious = comfortControlMetrics("md", getComfortTokens({ density: "spacious", textSize: "larger" }));
  assert.equal(spacious.minHeight, 52);
  assert.equal(spacious.paddingHorizontal, 20);
  assert.equal(spacious.fontSize, 20);
});
