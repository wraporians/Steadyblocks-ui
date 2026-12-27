import { test } from "node:test";
import assert from "node:assert/strict";
import {
  popoverSpec, popoverClassName, popoverTriggerClassName, popoverContentClassName,
  tooltipSpec, tooltipContentClassName, tooltipOpenDelay,
  hoverCardSpec, hoverCardContentClassName, hoverCardOpenDelay, hoverCardCloseDelay,
  sheetSpec, sheetContentClassName, sheetSides,
  drawerSpec, drawerContentClassName, drawerHandleClassName, drawerSides,
  overlaySides, overlayAligns, overlayDelay, isOverlayDismissKey,
} from "../dist/index.js";

test("overlay specs carry agent rules with package-root imports", () => {
  for (const spec of [popoverSpec, tooltipSpec, hoverCardSpec, sheetSpec, drawerSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react-native")), spec.name);
    assert.ok(spec.states.includes("open") && spec.states.includes("closed"), spec.name);
    assert.ok(spec.keyboard.some((k) => k.includes("Escape")), spec.name);
  }
  assert.ok(popoverSpec.aria.trigger.includes("aria-haspopup=dialog"));
  assert.ok(popoverSpec.aria.trigger.includes("aria-expanded"));
  assert.ok(popoverSpec.keyboard.some((k) => k.includes("outside")));
  assert.ok(popoverSpec.keyboard.some((k) => k.includes("returns focus")));
  assert.ok(tooltipSpec.aria.content.includes("role=tooltip"));
  assert.ok(tooltipSpec.aria.trigger.includes("aria-describedby"));
  assert.ok(tooltipSpec.keyboard.some((k) => k.includes("never focusable")));
  assert.ok(hoverCardSpec.keyboard.some((k) => k.includes("700ms")));
  assert.ok(sheetSpec.aria.content.includes("aria-modal=true"));
  assert.ok(sheetSpec.keyboard.some((k) => k.includes("focus trap")));
  assert.ok(drawerSpec.aria.handle.includes("visual only"));
  assert.ok(drawerSpec.keyboard.some((k) => k.includes("does not drag")));
});

test("class names cover sides and aligns", () => {
  assert.deepEqual([...overlaySides], ["top", "bottom", "left", "right"]);
  assert.deepEqual([...overlayAligns], ["start", "center", "end"]);
  assert.equal(popoverClassName(), "sb-popover");
  assert.equal(popoverTriggerClassName(), "sb-popover__trigger");
  for (const side of overlaySides) {
    assert.ok(popoverContentClassName(side).includes(`sb-overlay--${side}`));
    assert.ok(tooltipContentClassName(side).includes(`sb-overlay--${side}`));
    assert.ok(hoverCardContentClassName(side).includes(`sb-overlay--${side}`));
    assert.ok(sheetContentClassName(side).includes(`sb-sheet__content--${side}`));
    assert.ok(drawerContentClassName(side).includes(`sb-drawer__content--${side}`));
  }
  assert.ok(popoverContentClassName("top", "start").includes("sb-overlay--align-start"));
  assert.deepEqual([...sheetSides], [...overlaySides]);
  assert.deepEqual([...drawerSides], [...overlaySides]);
  assert.equal(drawerHandleClassName(), "sb-drawer__handle");
  assert.equal(sheetContentClassName(), "sb-sheet__content sb-sheet__content--right");
  assert.equal(drawerContentClassName(), "sb-drawer__content sb-drawer__content--bottom");
});

test("overlay delay sanitises and dismiss key is Escape only", () => {
  assert.equal(overlayDelay(undefined, 400), 400);
  assert.equal(overlayDelay(Number.NaN, 400), 400);
  assert.equal(overlayDelay(-50, 400), 0);
  assert.equal(overlayDelay(99999, 400), 5000);
  assert.equal(overlayDelay(250.6, 400), 251);
  assert.equal(tooltipOpenDelay, 400);
  assert.equal(hoverCardOpenDelay, 700);
  assert.equal(hoverCardCloseDelay, 300);
  assert.equal(isOverlayDismissKey("Escape"), true);
  assert.equal(isOverlayDismissKey("Enter"), false);
});
