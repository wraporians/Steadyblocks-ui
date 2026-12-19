import { test } from "node:test";
import assert from "node:assert/strict";
import { buttonSpec, buttonClassName, buttonVariants, buttonSizes } from "../dist/index.js";
test("spec covers states, keyboard and agent rules",()=>{
  for(const s of ["default","hover","focus-visible","active","disabled","loading"]) assert.ok(buttonSpec.states.includes(s),s);
  assert.ok(buttonSpec.keyboard.some(k=>k.includes("Enter")));
  assert.ok(buttonSpec.keyboard.some(k=>k.includes("Space")));
  assert.ok(buttonSpec.agentRules.some(r=>r.includes("@wrapcraft/react")));
  assert.ok(buttonSpec.agentRules.some(r=>r.includes("aria-label")));
});
test("class names for every variant and size",()=>{
  for(const v of buttonVariants) assert.ok(buttonClassName(v).includes(`wc-button--${v}`));
  for(const s of buttonSizes) assert.ok(buttonClassName("primary",s).includes(`wc-button--${s}`));
  assert.equal(buttonClassName(),"wc-button wc-button--primary wc-button--md");
});
