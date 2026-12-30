import { test } from "node:test";
import assert from "node:assert/strict";
import {
  homeIcon, iconDefinitions, iconNames, iconSpec, isIconName, parseIconPath,
  parseIconViewBox, resolveIconSegments, sanitizeIconSize,
  sanitizeStrokeWidth, transformIconSegments,
} from "../dist/index.js";

test("icon: 200 unique original definitions with in-grid segments", () => {
  assert.equal(iconNames.length, 200);
  assert.equal(new Set(iconNames).size, 200);
  for (const name of iconNames) {
    const def = iconDefinitions[name];
    assert.equal(def.name, name);
    assert.ok(def.segments.length >= 1, name);
    for (const [x1, y1, x2, y2] of def.segments) {
      for (const v of [x1, y1, x2, y2]) {
        assert.ok(v >= 0 && v <= 24, `${name} coordinate ${v} outside grid`);
      }
    }
  }
  assert.ok(isIconName("home"));
  assert.equal(isIconName("not-an-icon"), false);
  assert.equal(homeIcon.name, "home");
});

test("icon: custom path parsing (lines, curves, arcs, relative, close)", () => {
  assert.deepEqual(parseIconPath("M4 4 H20 V20 H4 Z"),
    [[4, 4, 20, 4], [20, 4, 20, 20], [20, 20, 4, 20], [4, 20, 4, 4]]);
  assert.ok(parseIconPath("M4 12 C8 4 16 4 20 12").length >= 8);
  assert.ok(parseIconPath("M4 12 Q12 2 20 12").length >= 8);
  assert.ok(parseIconPath("M4 12 A8 8 0 0 1 20 12").length >= 8);
  assert.deepEqual(parseIconPath("m4 4 l4 0"), [[4, 4, 8, 4]]);
  assert.deepEqual(parseIconPath("garbage"), []);
});

test("icon: resolve precedence, sanitising, transform, viewBox", () => {
  assert.deepEqual(resolveIconSegments({ name: "home" }), [], "name lookup is adapter-side so individual icons tree-shake");
  assert.equal(resolveIconSegments({ definition: homeIcon }), homeIcon.segments);
  assert.ok(resolveIconSegments({ paths: ["M0 0 L1 1"], name: "home" }).length === 1);
  assert.deepEqual(resolveIconSegments({}), []);
  assert.equal(sanitizeIconSize("sm"), 16);
  assert.equal(sanitizeIconSize(200), 96);
  assert.equal(sanitizeIconSize(Number.NaN), 20);
  assert.equal(sanitizeStrokeWidth(undefined), 2);
  assert.equal(sanitizeStrokeWidth(99), 4);
  assert.deepEqual(
    transformIconSegments([[12, 4, 12, 8]], { rotate: 90 }),
    [[20, 12, 16, 12]],
  );
  assert.deepEqual(
    transformIconSegments([[4, 12, 8, 12]], { flipHorizontal: true }),
    [[20, 12, 16, 12]],
  );
  assert.deepEqual(parseIconViewBox("0 0 32 32"), [0, 0, 32, 32]);
  assert.deepEqual(parseIconViewBox("junk"), [0, 0, 24, 24]);
  assert.ok(iconSpec.agentRules.some((r) => r.includes("HomeIcon")));
});
