import { test } from "node:test";
import assert from "node:assert/strict";
import { iconSegmentLayout } from "../dist/logic.js";

test("icon: segment layout maps grid strokes to rotated Views", () => {
  const horizontal = iconSegmentLayout([4, 12, 20, 12], 24);
  assert.equal(horizontal.rotateDeg, 0);
  assert.equal(horizontal.width, 16);
  assert.equal(horizontal.height, 2);
  assert.equal(horizontal.left, 4);
  assert.equal(horizontal.top, 11);
  const vertical = iconSegmentLayout([12, 4, 12, 20], 24);
  assert.equal(vertical.rotateDeg, 90);
  const diagonal = iconSegmentLayout([4, 4, 20, 20], 48, [0, 0, 24, 24], 1);
  assert.equal(diagonal.rotateDeg, 45);
  assert.equal(diagonal.height, 2);
  const dot = iconSegmentLayout([12, 12, 12.01, 12], 20);
  assert.ok(dot.width >= 1.6, "dot segments keep a visible minimum");
});
