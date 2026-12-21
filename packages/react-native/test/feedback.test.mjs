import { test } from "node:test";
import assert from "node:assert/strict";
import {
  directionStyle, feedbackMetrics, itemAccessibilityState, itemColors,
  itemMetrics, markerColor, toastColors, toastViewportAnchor,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("feedback pressable targets are >=44dp", () => {
  assert.ok(feedbackMetrics.itemMinHeight >= 44);
  assert.ok(feedbackMetrics.actionMinHeight >= 44);
  assert.ok(feedbackMetrics.dismissMinHeight >= 44);
  assert.ok(feedbackMetrics.dismissMinWidth >= 44);
  assert.ok(itemMetrics.sm.minHeight + itemMetrics.sm.hitSlop * 2 >= 44);
  assert.ok(itemMetrics.md.minHeight >= 44);
});

test("item/marker/toast colours from tokens", () => {
  const tokens = getNativeTokens();
  assert.equal(itemColors("outline", false, tokens).backgroundColor, tokens.surfaceRaised);
  assert.equal(itemColors("muted", false, tokens).backgroundColor, tokens.surface);
  assert.equal(itemColors("default", true, tokens).borderColor, tokens.accent);
  assert.deepEqual(itemAccessibilityState(true, false),
    { selected: true, disabled: false });
  assert.equal(markerColor("success", tokens), tokens.success);
  assert.equal(markerColor("danger", tokens), tokens.danger);
  assert.equal(markerColor("default", tokens), tokens.muted);
  assert.equal(toastColors("danger", tokens).accentColor, tokens.danger);
  assert.equal(toastColors("info", tokens).iconBackgroundColor, tokens.accent);
});

test("direction style and toast viewport logical anchoring", () => {
  assert.deepEqual(directionStyle("rtl"), { direction: "rtl" });
  assert.deepEqual(toastViewportAnchor("bottom-end", "ltr"),
    { bottom: 16, right: 16 });
  assert.deepEqual(toastViewportAnchor("bottom-end", "rtl"),
    { bottom: 16, left: 16 });
  assert.deepEqual(toastViewportAnchor("top-start", "rtl"),
    { top: 16, right: 16 });
});
