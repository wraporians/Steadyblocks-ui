import { test } from "node:test";
import assert from "node:assert/strict";
import { getComfortTokens, getNativeTokens } from "@steadyblocks/tokens";
import { badgeColors, avatarMetrics, spinnerMetrics, skeletonPulseMs, skeletonRadius, progressAccessibilityValue, subscribeReduceMotion } from "../dist/logic.js";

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

test("skeleton pulse follows motion axis + OS reduce-motion", () => {
  const full = getComfortTokens({ motion: "full" });
  assert.equal(skeletonPulseMs(full, false), Math.max(full.motionDurationSlow, 1) * 2.5);
  assert.equal(skeletonPulseMs(full, true), 0);
  assert.equal(skeletonPulseMs(getComfortTokens({ motion: "reduced" }), false), 0);
  assert.equal(skeletonPulseMs(getComfortTokens({ motion: "none" }), false), 0);
});

test("subscribeReduceMotion: initial value, live changes, cleanup", async () => {
  const seen = [];
  let listener; let removed = false;
  const source = {
    isReduceMotionEnabled: async () => true,
    addEventListener: (event, fn) => {
      assert.equal(event, "reduceMotionChanged");
      listener = fn;
      return { remove: () => { removed = true; } };
    },
  };
  const unsubscribe = subscribeReduceMotion(source, (v) => seen.push(v));
  await Promise.resolve();
  listener(false);
  unsubscribe();
  assert.deepEqual(seen, [true, false]);
  assert.equal(removed, true);
  // A late initial answer after cleanup must not call back.
  let resolveInitial;
  const late = {
    isReduceMotionEnabled: () => new Promise((r) => { resolveInitial = r; }),
    addEventListener: () => ({ remove: () => {} }),
  };
  const seenLate = [];
  subscribeReduceMotion(late, (v) => seenLate.push(v))();
  resolveInitial(true);
  await Promise.resolve();
  assert.deepEqual(seenLate, []);
});
