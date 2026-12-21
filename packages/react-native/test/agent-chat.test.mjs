import { test } from "node:test";
import assert from "node:assert/strict";
import {
  agentChatMetrics, attachmentColors, bubbleColors, bubbleRadii,
  messageScrollerAtBottom, messageStatusColor, traceMarkerColors,
  traceToggleAccessibilityState,
} from "../dist/logic.js";
import { getNativeTokens } from "../../tokens/dist/index.js";

test("agent/chat pressable targets are >=44dp", () => {
  assert.ok(agentChatMetrics.removeMinHeight >= 44);
  assert.ok(agentChatMetrics.removeMinWidth >= 44);
  assert.ok(agentChatMetrics.latestMinHeight >= 44);
  assert.ok(agentChatMetrics.traceToggleMinHeight >= 44);
});

test("bubble colours and grouped radii", () => {
  const tokens = getNativeTokens();
  assert.equal(bubbleColors("user", tokens).backgroundColor, tokens.accent);
  assert.equal(bubbleColors("user", tokens).color, tokens.onAccent);
  assert.equal(bubbleColors("assistant", tokens).backgroundColor, tokens.surfaceRaised);
  assert.equal(bubbleColors("system", tokens).color, tokens.muted);
  const end = bubbleRadii("end", "middle");
  assert.equal(end.borderTopRightRadius, agentChatMetrics.bubbleGroupedRadius);
  assert.equal(end.borderBottomRightRadius, agentChatMetrics.bubbleGroupedRadius);
  const startSingle = bubbleRadii("start", "single");
  assert.equal(startSingle.borderBottomLeftRadius, agentChatMetrics.bubbleTailRadius);
  assert.equal(startSingle.borderTopLeftRadius, agentChatMetrics.bubbleRadius);
});

test("attachment/message/trace status colours and state", () => {
  const tokens = getNativeTokens();
  assert.equal(attachmentColors("error", tokens).borderColor, tokens.danger);
  assert.equal(attachmentColors("ready", tokens).metaColor, tokens.muted);
  assert.equal(messageStatusColor("failed", tokens), tokens.danger);
  assert.equal(messageStatusColor("read", tokens), tokens.accent);
  assert.equal(traceMarkerColors("succeeded", tokens).backgroundColor, tokens.success);
  assert.equal(traceMarkerColors("failed", tokens).backgroundColor, tokens.danger);
  assert.equal(traceMarkerColors("running", tokens).borderColor, tokens.accent);
  assert.deepEqual(traceToggleAccessibilityState(true), { expanded: true });
  assert.deepEqual(traceToggleAccessibilityState(), { expanded: false });
});

test("message scroller at-bottom from RN scroll metrics", () => {
  assert.equal(messageScrollerAtBottom(
    { contentOffsetY: 900, layoutHeight: 100, contentHeight: 1000 }), true);
  assert.equal(messageScrollerAtBottom(
    { contentOffsetY: 700, layoutHeight: 100, contentHeight: 1000 }), false);
});
