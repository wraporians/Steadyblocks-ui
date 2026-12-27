import { test } from "node:test";
import assert from "node:assert/strict";
import {
  inputSpec, inputClassName, inputSizes, describedByIds,
  dialogSpec, dialogClassName, dialogSizes, trapTabTarget, isFocusable,
  cardSpec, cardClassName, cardVariants, cardPartClassNames,
} from "../dist/index.js";

test("input spec covers states, label rule and describedby", () => {
  for (const s of ["default", "focus-visible", "disabled", "readonly", "invalid", "required"]) assert.ok(inputSpec.states.includes(s), s);
  assert.ok(inputSpec.agentRules.some((r) => r.includes("@steadyblocks/react")));
  assert.ok(inputSpec.agentRules.some((r) => r.includes("placeholder")));
  assert.equal(inputClassName(), "sb-input sb-input--md");
  for (const s of inputSizes) assert.ok(inputClassName(s).includes(`sb-input--${s}`));
  assert.equal(describedByIds("a", undefined, "b"), "a b");
  assert.equal(describedByIds(undefined, false), undefined);
});

test("dialog spec covers Escape, trap and focus return", () => {
  assert.ok(dialogSpec.keyboard.some((k) => k.includes("Escape")));
  assert.ok(dialogSpec.keyboard.some((k) => k.includes("focus trap")));
  assert.ok(dialogSpec.keyboard.some((k) => k.includes("returns focus")));
  assert.equal(dialogSpec.aria["aria-modal"], "true while open");
  assert.equal(dialogClassName(), "sb-dialog sb-dialog--md");
  for (const s of dialogSizes) assert.ok(dialogClassName(s).includes(`sb-dialog--${s}`));
});

test("focus trap cycles at both ends and recovers from outside", () => {
  const el = (name, extra = {}) => ({ name, focus() {}, ...extra });
  const a = el("a"), b = el("b"), c = el("c");
  assert.equal(trapTabTarget([a, b, c], c, false), a, "Tab on last wraps to first");
  assert.equal(trapTabTarget([a, b, c], a, true), c, "Shift+Tab on first wraps to last");
  assert.equal(trapTabTarget([a, b, c], b, false), null, "mid-list Tab is native");
  assert.equal(trapTabTarget([a, b, c], b, true), null, "mid-list Shift+Tab is native");
  assert.equal(trapTabTarget([a, b, c], null, false), a, "focus outside enters at first");
  assert.equal(trapTabTarget([a, b, c], null, true), c, "Shift+Tab from outside enters at last");
  const disabled = el("d", { disabled: true });
  const hidden = el("h", { getAttribute: (n) => (n === "aria-hidden" ? "true" : null) });
  assert.equal(isFocusable(disabled), false);
  assert.equal(isFocusable(hidden), false);
  assert.equal(trapTabTarget([a, disabled, hidden], a, false), a, "only one focusable wraps to itself");
  assert.equal(trapTabTarget([], null, false), null);
});

test("card spec forbids clickable card, variants and parts", () => {
  assert.ok(cardSpec.agentRules.some((r) => r.includes("Never make the whole card")));
  assert.ok(cardSpec.keyboard.some((k) => k.includes("not focusable")));
  assert.equal(cardClassName(), "sb-card sb-card--elevated");
  for (const v of cardVariants) assert.ok(cardClassName(v).includes(`sb-card--${v}`));
  assert.equal(cardPartClassNames.title, "sb-card__title");
});
