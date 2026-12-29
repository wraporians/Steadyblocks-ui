import { test } from "node:test";
import assert from "node:assert/strict";
import {
  badgeSpec, badgeClassName, badgeVariants,
  avatarSpec, avatarClassName, avatarInitials, avatarSizes,
  separatorSpec, separatorClassName,
  skeletonSpec, skeletonClassName, skeletonVariants, skeletonRegionClassName,
  skeletonRegionPhases, skeletonRegionRemainingMs, SKELETON_MIN_DISPLAY_MS,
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

test("skeleton region handoff contract: phases, min-display floor, agent rules", () => {
  assert.deepEqual([...skeletonRegionPhases], ["loading", "handoff", "ready"]);
  for (const phase of skeletonRegionPhases) {
    assert.equal(skeletonRegionClassName(phase), `sb-skeleton-region sb-skeleton-region--${phase}`);
  }
  assert.equal(SKELETON_MIN_DISPLAY_MS, 300);
  assert.equal(skeletonRegionRemainingMs(1000, 1000), 300);
  assert.equal(skeletonRegionRemainingMs(1000, 1200), 100);
  assert.equal(skeletonRegionRemainingMs(1000, 5000), 0);
  assert.equal(skeletonRegionRemainingMs(1000, 900), 300); // clock skew never extends past floor
  assert.equal(skeletonRegionRemainingMs(1000, 1000, 0), 0);
  assert.equal(skeletonRegionRemainingMs(1000, 1000, Number.NaN), 0);
  assert.ok(skeletonSpec.aria.busy.includes("aria-busy"));
  assert.ok(skeletonSpec.aria.status.includes("role=status"));
  assert.ok(skeletonSpec.agentRules.some((r) => r.includes("SkeletonRegion")));
  assert.ok(skeletonSpec.keyboard.some((k) => k.includes("never moves, delays or drops focus")));
});
