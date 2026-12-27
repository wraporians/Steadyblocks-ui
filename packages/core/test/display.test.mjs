import { test } from "node:test";
import assert from "node:assert/strict";
import {
  badgeSpec, badgeClassName, badgeVariants,
  avatarSpec, avatarClassName, avatarInitials, avatarSizes,
  separatorSpec, separatorClassName,
  skeletonSpec, skeletonClassName, skeletonVariants,
  spinnerSpec, spinnerClassName, spinnerSizes,
  progressSpec, progressClassName, progressPercent,
} from "../dist/index.js";

test("display specs carry agent rules with package-root imports", () => {
  for (const spec of [badgeSpec, avatarSpec, separatorSpec, skeletonSpec, spinnerSpec, progressSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.keyboard.some((k) => k.includes("not focusable")), spec.name);
  }
  assert.ok(badgeSpec.agentRules.some((r) => r.includes("never colour alone")));
  assert.ok(progressSpec.aria.label.includes("accessible label"));
  assert.ok(skeletonSpec.aria.hidden.includes("aria-hidden"));
});

test("class names cover variants and sizes", () => {
  for (const v of badgeVariants) assert.ok(badgeClassName(v).includes(`sb-badge--${v}`));
  for (const s of avatarSizes) assert.ok(avatarClassName(s).includes(`sb-avatar--${s}`));
  for (const v of skeletonVariants) assert.ok(skeletonClassName(v).includes(`sb-skeleton--${v}`));
  for (const s of spinnerSizes) assert.ok(spinnerClassName(s).includes(`sb-spinner--${s}`));
  assert.equal(separatorClassName("vertical"), "sb-separator sb-separator--vertical");
  assert.equal(progressClassName(), "sb-progress");
});

test("avatar initials", () => {
  assert.equal(avatarInitials("Suraj Sanwal"), "SS");
  assert.equal(avatarInitials("Ada"), "A");
  assert.equal(avatarInitials("  grace   brewster hopper "), "GB");
  assert.equal(avatarInitials(""), "?");
  assert.equal(avatarInitials(undefined), "?");
});

test("progress percent clamps and indeterminate is null", () => {
  assert.equal(progressPercent(50), 50);
  assert.equal(progressPercent(1, 4), 25);
  assert.equal(progressPercent(150), 100);
  assert.equal(progressPercent(-5), 0);
  assert.equal(progressPercent(undefined), null);
  assert.equal(progressPercent(null), null);
  assert.equal(progressPercent(Number.NaN), null);
});
