import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptySpec, emptyClassName, emptyHeadingTag, emptyVariants,
  itemSpec, itemClassName, itemGroupClassName, itemKind, itemMainClassName,
  itemSizes, itemVariants,
  markerSpec, markerClassName, markerIcon, markerSizes, markerVariants,
  directionSpec, directionClassName, directionSide, directions, isRtl,
  oppositeDirection, resolveDirection,
  toastSpec, enqueueToast, sanitizeToastDuration, sanitizeToastMaxVisible,
  toastClassName, toastDismissLabel, toastIcon, toastLive, toastPositions,
  toastQueueLimit, toastQueueState, toastRole, toastVariants,
  toastViewportClassName,
} from "../dist/index.js";

test("feedback specs carry agent rules with package-root imports", () => {
  for (const spec of [emptySpec, itemSpec, markerSpec, directionSpec, toastSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.keyboard.length >= 2, spec.name);
    assert.ok(spec.states.length >= 2, spec.name);
  }
  assert.ok(emptySpec.aria.role.includes("status"));
  assert.ok(emptySpec.aria.heading.includes("heading"));
  assert.ok(itemSpec.aria.list.includes("ul"));
  assert.ok(itemSpec.aria.selected.includes("Selected"));
  assert.ok(markerSpec.aria.text.includes("never colour"));
  assert.ok(directionSpec.aria.native.includes("forceRTL"));
  assert.ok(toastSpec.aria.timing.includes("pauses on hover"));
  assert.ok(toastSpec.aria.queue.includes("maxToasts"));
});

test("empty variants, heading tag and classes", () => {
  assert.deepEqual([...emptyVariants], ["default", "outline"]);
  assert.equal(emptyHeadingTag(), "h2");
  assert.equal(emptyHeadingTag(3), "h3");
  assert.equal(emptyHeadingTag(4), "h4");
  assert.equal(emptyHeadingTag(9), "h2");
  assert.equal(emptyClassName(), "sb-empty sb-empty--default");
  assert.ok(emptyClassName("outline").includes("--outline"));
});

test("item variants, sizes, kind and classes", () => {
  assert.deepEqual([...itemVariants], ["default", "outline", "muted"]);
  assert.deepEqual([...itemSizes], ["sm", "md", "lg"]);
  assert.equal(itemKind("/x"), "link");
  assert.equal(itemKind(undefined, true), "button");
  assert.equal(itemKind(), "static");
  assert.equal(itemGroupClassName(), "sb-item-group");
  assert.equal(itemClassName(), "sb-item sb-item--default sb-item--md");
  assert.ok(itemClassName("outline", "lg").includes("sb-item--lg"));
  assert.equal(itemMainClassName("link"), "sb-item__main sb-item__main--link");
});

test("marker variants, sizes, icons and classes", () => {
  assert.deepEqual([...markerVariants],
    ["default", "info", "success", "warning", "danger"]);
  assert.deepEqual([...markerSizes], ["sm", "md"]);
  assert.equal(markerIcon("success"), "✓");
  assert.equal(markerIcon("danger"), "×");
  assert.equal(markerClassName(), "sb-marker sb-marker--default sb-marker--md");
  assert.ok(markerClassName("warning", "sm").includes("sb-marker--sm"));
});

test("direction resolution and logical sides", () => {
  assert.deepEqual([...directions], ["ltr", "rtl"]);
  assert.equal(resolveDirection("rtl"), "rtl");
  assert.equal(resolveDirection("sideways"), "ltr");
  assert.equal(resolveDirection(undefined, "rtl"), "rtl");
  assert.equal(isRtl("rtl"), true);
  assert.equal(isRtl("ltr"), false);
  assert.equal(oppositeDirection("rtl"), "ltr");
  assert.equal(directionSide("ltr", "start"), "left");
  assert.equal(directionSide("rtl", "start"), "right");
  assert.equal(directionSide("rtl", "end"), "left");
  assert.equal(directionClassName("rtl"), "sb-direction sb-direction--rtl");
});

test("toast roles, duration sanitising and dismiss label", () => {
  assert.deepEqual([...toastVariants], ["info", "success", "warning", "danger"]);
  assert.deepEqual([...toastPositions],
    ["top-start", "top-end", "bottom-start", "bottom-end"]);
  assert.equal(toastRole("info"), "status");
  assert.equal(toastRole("success"), "status");
  assert.equal(toastRole("warning"), "alert");
  assert.equal(toastRole("danger"), "alert");
  assert.equal(toastLive("danger"), "assertive");
  assert.equal(toastLive("info"), "polite");
  assert.equal(toastIcon("success"), "✓");
  assert.equal(toastDismissLabel("Saved"), "Dismiss notification: Saved");
  assert.equal(sanitizeToastDuration(), 5000);
  assert.equal(sanitizeToastDuration(0), 0);
  assert.equal(sanitizeToastDuration(Infinity), 0);
  assert.equal(sanitizeToastDuration(10), 1000);
  assert.equal(sanitizeToastDuration(999999), 30000);
  assert.equal(sanitizeToastDuration(-5), 5000);
  assert.equal(sanitizeToastMaxVisible(), 3);
  assert.equal(sanitizeToastMaxVisible(99), 5);
  assert.equal(sanitizeToastMaxVisible(0), 1);
  assert.equal(toastClassName(), "sb-toast sb-toast--info");
  assert.equal(toastViewportClassName(),
    "sb-toast-viewport sb-toast-viewport--bottom-end");
});

test("toast queue: replace by id, cap total, visible window FIFO", () => {
  const a = { id: "a", title: "A" };
  const b = { id: "b", title: "B" };
  const c = { id: "c", title: "C" };
  const d = { id: "d", title: "D" };
  let queue = enqueueToast([], a);
  queue = enqueueToast(queue, b);
  queue = enqueueToast(queue, { id: "a", title: "A2" });
  assert.deepEqual(queue.map((t) => t.title), ["A2", "B"]);
  const full = Array.from({ length: toastQueueLimit },
    (_, i) => ({ id: String(i), title: String(i) }));
  assert.equal(enqueueToast(full, d).length, toastQueueLimit);
  const state = toastQueueState([a, b, c, d], 3);
  assert.deepEqual(state.visible.map((t) => t.id), ["a", "b", "c"]);
  assert.deepEqual(state.queued.map((t) => t.id), ["d"]);
  assert.equal(state.queuedCount, 1);
  assert.equal(toastQueueState([a], 99).queuedCount, 0);
});
