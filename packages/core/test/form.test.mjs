import { test } from "node:test";
import assert from "node:assert/strict";
import {
  labelSpec, labelClassName,
  textareaSpec, textareaClassName, textareaSizes,
  checkboxSpec, checkboxClassName, checkboxSizes,
  switchSpec, switchClassName, switchSizes,
  radioGroupSpec, radioGroupClassName, radioGroupOrientations, radioClassName,
} from "../dist/index.js";

test("form specs carry agent rules with package-root imports", () => {
  for (const spec of [labelSpec, textareaSpec, checkboxSpec, switchSpec, radioGroupSpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@wrapcraft/react")), spec.name);
    assert.ok(spec.states.length > 1, spec.name);
  }
  assert.ok(checkboxSpec.aria["aria-checked"].includes("mixed"));
  assert.ok(switchSpec.aria.role.includes('role="switch"'));
  assert.ok(radioGroupSpec.keyboard.some((k) => k.includes("Arrow keys")));
  assert.ok(textareaSpec.keyboard.some((k) => k.includes("newline")));
});

test("class names cover sizes and orientations", () => {
  assert.equal(labelClassName(), "wc-label");
  for (const s of textareaSizes) assert.ok(textareaClassName(s).includes(`wc-textarea--${s}`));
  for (const s of checkboxSizes) assert.ok(checkboxClassName(s).includes(`wc-checkbox--${s}`));
  for (const s of switchSizes) assert.ok(switchClassName(s).includes(`wc-switch--${s}`));
  for (const o of radioGroupOrientations) assert.ok(radioGroupClassName(o).includes(`wc-radio-group--${o}`));
  assert.equal(radioClassName(), "wc-radio");
});
