import { test } from "node:test";
import assert from "node:assert/strict";
import {
  drawerHandleMetrics, overlayAccessibilityState, overlayMetrics,
  overlayPanelAlignment, overlayPanelRadius, tooltipAccessibilityHint,
} from "../dist/logic.js";

test("overlay targets are >=44dp and handle is visual-only sized", () => {
  assert.ok(overlayMetrics.triggerMinHeight >= 44);
  assert.ok(overlayMetrics.closeSize >= 44);
  assert.ok(drawerHandleMetrics.width >= 44);
});

test("panel alignment anchors to the requested edge", () => {
  assert.equal(overlayPanelAlignment("bottom").justifyContent, "flex-end");
  assert.equal(overlayPanelAlignment("top").justifyContent, "flex-start");
  assert.equal(overlayPanelAlignment("left").alignItems, "flex-start");
  assert.equal(overlayPanelAlignment("right").alignItems, "flex-end");
});

test("panel radius rounds only the inner edge", () => {
  const bottom = overlayPanelRadius("bottom");
  assert.ok(bottom.borderTopLeftRadius > 0 && bottom.borderBottomLeftRadius === 0);
  const right = overlayPanelRadius("right");
  assert.ok(right.borderTopLeftRadius > 0 && right.borderTopRightRadius === 0);
  const left = overlayPanelRadius("left");
  assert.ok(left.borderTopRightRadius > 0 && left.borderTopLeftRadius === 0);
  const top = overlayPanelRadius("top");
  assert.ok(top.borderBottomLeftRadius > 0 && top.borderTopLeftRadius === 0);
});

test("expanded accessibility state and tooltip hint", () => {
  assert.deepEqual(overlayAccessibilityState(true), { expanded: true, disabled: false });
  assert.deepEqual(overlayAccessibilityState(false, true), { expanded: false, disabled: true });
  assert.equal(tooltipAccessibilityHint(" Save changes "), "Save changes");
  assert.equal(tooltipAccessibilityHint("  "), undefined);
  assert.equal(tooltipAccessibilityHint(undefined), undefined);
});
