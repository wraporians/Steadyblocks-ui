import { test } from "node:test";
import assert from "node:assert/strict";
import { getNativeTokens } from "@steadyblocks/tokens";
import {
  breadcrumbMetrics, breadcrumbPageAccessibilityState, buttonGroupChildRadius, buttonGroupDirection,
  kbdMetrics, nativeAspectRatio, typographyAccessibilityRole, typographyColor, typographyMetrics,
} from "../dist/logic.js";

test("native aspect ratio sanitises like core", () => {
  assert.equal(nativeAspectRatio(4 / 3), 4 / 3);
  assert.equal(nativeAspectRatio(), 16 / 9);
  assert.equal(nativeAspectRatio(0), 16 / 9);
  assert.equal(nativeAspectRatio(Number.NaN), 16 / 9);
});

test("breadcrumb targets are >=44dp, current page selected state", () => {
  assert.ok(breadcrumbMetrics.minHeight >= 44);
  assert.deepEqual(breadcrumbPageAccessibilityState(), { selected: true });
});

test("button group direction and attached-corner radii", () => {
  assert.equal(buttonGroupDirection(), "row");
  assert.equal(buttonGroupDirection("vertical"), "column");
  const first = buttonGroupChildRadius("horizontal", "first");
  assert.equal(first.borderTopLeftRadius, 10);
  assert.equal(first.borderTopRightRadius, 0);
  const last = buttonGroupChildRadius("horizontal", "last");
  assert.equal(last.borderTopRightRadius, 10);
  assert.equal(last.borderBottomLeftRadius, 0);
  assert.deepEqual(buttonGroupChildRadius("horizontal", "middle"), {
    borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0,
  });
  const vFirst = buttonGroupChildRadius("vertical", "first");
  assert.equal(vFirst.borderTopRightRadius, 10);
  assert.equal(vFirst.borderBottomRightRadius, 0);
  const only = buttonGroupChildRadius("vertical", "only");
  assert.ok(Object.values(only).every((r) => r === 10));
});

test("kbd metrics scale with size", () => {
  assert.ok(kbdMetrics.sm.fontSize < kbdMetrics.md.fontSize);
  assert.ok(kbdMetrics.md.fontSize < kbdMetrics.lg.fontSize);
});

test("typography metrics, header role and muted colour", () => {
  assert.ok(typographyMetrics.h1.fontSize > typographyMetrics.h2.fontSize);
  assert.ok(typographyMetrics.body.lineHeight >= typographyMetrics.body.fontSize * 1.5);
  assert.equal(typographyAccessibilityRole("h2"), "header");
  assert.equal(typographyAccessibilityRole("h2", "p"), undefined);
  assert.equal(typographyAccessibilityRole("body", "h3"), "header");
  assert.equal(typographyAccessibilityRole("body"), undefined);
  const t = getNativeTokens("comfort-sage", "light");
  assert.equal(typographyColor("muted", t), t.muted);
  assert.equal(typographyColor("lead", t), t.muted);
  assert.equal(typographyColor("body", t), t.text);
});
