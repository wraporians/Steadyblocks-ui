import { test } from "node:test";
import assert from "node:assert/strict";
import { getNativeTokens } from "@steadyblocks/tokens";
import { badgeColors, avatarMetrics, spinnerMetrics, skeletonRadius, progressAccessibilityValue } from "../dist/logic.js";

test("badge colours per variant from native tokens", () => {
  const t = getNativeTokens("comfort-sage", "light");
  assert.equal(badgeColors("default", t).backgroundColor, t.accent);
  assert.equal(badgeColors("danger", t).backgroundColor, t.danger);
  assert.equal(badgeColors("success", t).color, t.onSuccess);
  assert.equal(badgeColors("warning", t).backgroundColor, t.warning);
  assert.equal(badgeColors("outline", t).backgroundColor, "transparent");
  const dark = getNativeTokens("ocean-depth", "dark");
  assert.equal(badgeColors("secondary", dark).color, dark.text);
});

test("avatar/spinner/skeleton metrics", () => {
  assert.deepEqual(avatarMetrics.md, { size: 40, fontSize: 14 });
  assert.equal(spinnerMetrics.lg, "large");
  assert.equal(skeletonRadius("circular", 40, 40), 20);
  assert.equal(skeletonRadius("text"), 4);
});

test("progress accessibilityValue clamps, indeterminate omits now", () => {
  assert.deepEqual(progressAccessibilityValue(40), { min: 0, max: 100, now: 40 });
  assert.deepEqual(progressAccessibilityValue(150), { min: 0, max: 100, now: 100 });
  assert.deepEqual(progressAccessibilityValue(undefined), { min: 0, max: 100 });
  assert.deepEqual(progressAccessibilityValue(null, 4), { min: 0, max: 4 });
});
