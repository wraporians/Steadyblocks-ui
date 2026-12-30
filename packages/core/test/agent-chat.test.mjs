import { test } from "node:test";
import assert from "node:assert/strict";
import {
  attachmentSpec, attachmentClassName, attachmentListClassName,
  attachmentMetaText, attachmentRemoveLabel, attachmentStatuses,
  attachmentStatusLabel, formatFileSize,
  bubbleSpec, bubbleAlignForVariant, bubbleClassName, bubbleIsGrouped,
  bubblePositions, bubbleVariants,
  messageSpec, messageAccessibleLabel, messageBubbleVariant,
  messageClassName, messageKinds, messageStatusLabel, messageStatuses,
  messageScrollerSpec, messageScrollerClassName,
  messageScrollerDistanceFromBottom, messageScrollerIsAtBottom,
  messageScrollerShouldSmoothScroll,
  messageScrollerViewportClassName,
  traceSpec, formatTraceDuration, traceClassName, traceStepClassName,
  traceStepStatusLabel, traceStepStatuses, traceSummary, traceTotalDurationMs,
} from "../dist/index.js";

test("agent/chat specs carry agent rules with package-root imports", () => {
  for (const spec of [attachmentSpec, bubbleSpec, messageSpec,
    messageScrollerSpec, traceSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
    assert.ok(spec.states.length >= 3, spec.name);
  }
  assert.ok(attachmentSpec.aria["remove action"].includes("Remove attachment"));
  assert.ok(bubbleSpec.aria.grouping.includes("position"));
  assert.ok(messageSpec.aria.status.includes("failed"));
  assert.ok(messageScrollerSpec.aria.role.includes("log"));
  assert.ok(messageScrollerSpec.aria["scroll-to-latest"].includes("Scroll to latest"));
  assert.ok(traceSpec.aria.expandable.includes("aria-expanded"));
});

test("attachment metadata, status and remove label helpers", () => {
  assert.deepEqual([...attachmentStatuses], ["ready", "uploading", "error"]);
  assert.equal(formatFileSize(0), "0 B");
  assert.equal(formatFileSize(512), "512 B");
  assert.equal(formatFileSize(1536), "1.5 KB");
  assert.equal(formatFileSize(2 * 1024 * 1024), "2 MB");
  assert.equal(formatFileSize(undefined), undefined);
  assert.equal(formatFileSize(-1), undefined);
  assert.equal(attachmentStatusLabel("ready"), "Ready");
  assert.equal(attachmentStatusLabel("uploading", 42.4), "Uploading, 42%");
  assert.equal(attachmentStatusLabel("uploading", 140), "Uploading, 100%");
  assert.equal(attachmentStatusLabel("uploading"), "Uploading");
  assert.equal(attachmentStatusLabel("error"), "Upload failed");
  assert.equal(
    attachmentMetaText({ mimeType: "application/pdf", sizeBytes: 1536 }),
    "PDF · 1.5 KB · Ready");
  assert.equal(attachmentMetaText({ status: "error" }), "Upload failed");
  assert.equal(attachmentRemoveLabel("report.pdf"), "Remove attachment report.pdf");
  assert.equal(attachmentClassName(), "sb-attachment sb-attachment--ready");
  assert.ok(attachmentClassName("error").includes("--error"));
  assert.equal(attachmentListClassName(), "sb-attachment-list");
});

test("bubble variants, alignment and grouping helpers", () => {
  assert.deepEqual([...bubbleVariants], ["user", "assistant", "system", "tool"]);
  assert.deepEqual([...bubblePositions], ["single", "first", "middle", "last"]);
  assert.equal(bubbleAlignForVariant("user"), "end");
  assert.equal(bubbleAlignForVariant("assistant"), "start");
  assert.equal(bubbleAlignForVariant("system"), "start");
  assert.equal(bubbleIsGrouped("single"), false);
  assert.equal(bubbleIsGrouped("middle"), true);
  assert.equal(bubbleClassName("user"),
    "sb-bubble sb-bubble--user sb-bubble--end sb-bubble--single");
  assert.ok(bubbleClassName("assistant", "end", "first").includes("sb-bubble--end"));
  assert.ok(bubbleClassName("tool", undefined, "last").includes("sb-bubble--last"));
});

test("message kinds, status labels and accessible name", () => {
  assert.deepEqual([...messageKinds], ["user", "assistant", "system", "tool"]);
  assert.deepEqual([...messageStatuses],
    ["sending", "sent", "delivered", "read", "failed", "streaming"]);
  assert.equal(messageStatusLabel("failed"), "Failed to send");
  assert.equal(messageStatusLabel("streaming"), "Generating response");
  assert.equal(messageStatusLabel("read"), "Read");
  assert.equal(messageBubbleVariant("tool"), "tool");
  assert.equal(
    messageAccessibleLabel({ author: "You", time: "10:42", status: "read" }),
    "Message from You, 10:42, Read");
  assert.equal(messageAccessibleLabel({ author: "Agent" }), "Message from Agent");
  assert.equal(messageClassName("user"), "sb-message sb-message--user");
});

test("message scroller at-bottom metrics", () => {
  const metrics = { scrollTop: 900, clientHeight: 100, scrollHeight: 1000 };
  assert.equal(messageScrollerIsAtBottom(metrics), true);
  assert.equal(messageScrollerIsAtBottom({ ...metrics, scrollTop: 800 }), false);
  assert.equal(messageScrollerIsAtBottom({ ...metrics, scrollTop: 960 }), true);
  assert.equal(messageScrollerDistanceFromBottom({ ...metrics, scrollTop: 800 }), 100);
  // Smooth scroll: full motion + no OS preference only.
  assert.equal(messageScrollerShouldSmoothScroll({}), true);
  assert.equal(messageScrollerShouldSmoothScroll({ smooth: false }), false);
  assert.equal(messageScrollerShouldSmoothScroll({ motion: "reduced" }), false);
  assert.equal(messageScrollerShouldSmoothScroll({ motion: "none" }), false);
  assert.equal(messageScrollerShouldSmoothScroll({ prefersReducedMotion: true }), false);
  assert.equal(messageScrollerShouldSmoothScroll({ motion: null }), true);
  assert.equal(messageScrollerDistanceFromBottom({ ...metrics, scrollTop: 1200 }), 0);
  assert.equal(messageScrollerClassName(), "sb-message-scroller");
  assert.equal(messageScrollerViewportClassName(), "sb-message-scroller__viewport");
});

test("trace statuses, durations and summary", () => {
  assert.deepEqual([...traceStepStatuses],
    ["pending", "running", "succeeded", "failed", "skipped"]);
  assert.equal(traceStepStatusLabel("running"), "Running");
  assert.equal(traceStepStatusLabel("skipped"), "Skipped");
  assert.equal(formatTraceDuration(240), "240 ms");
  assert.equal(formatTraceDuration(1200), "1.2 s");
  assert.equal(formatTraceDuration(65000), "1 min 5 s");
  assert.equal(formatTraceDuration(60000), "1 min");
  assert.equal(formatTraceDuration(undefined), undefined);
  const steps = [
    { id: "a", label: "Search", status: "succeeded", durationMs: 800 },
    { id: "b", label: "Read", status: "succeeded", durationMs: 400 },
    { id: "c", label: "Write", status: "failed", durationMs: 100 },
    { id: "d", label: "Check", status: "running" },
    { id: "e", label: "Ship", status: "pending" },
  ];
  assert.equal(traceTotalDurationMs(steps), 1300);
  assert.equal(traceTotalDurationMs([{ id: "x", label: "X", status: "pending" }]), undefined);
  assert.equal(traceSummary(steps),
    "2 of 5 steps succeeded, 1 failed, 1 running, 1 pending · 1.3 s total");
  assert.equal(traceSummary([]), "No steps yet");
  assert.equal(traceClassName(), "sb-trace");
  assert.ok(traceStepClassName("failed").includes("--failed"));
});
