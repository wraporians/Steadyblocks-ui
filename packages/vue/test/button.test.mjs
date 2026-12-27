import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Button } from "../dist/index.js";
async function html(props, label="Save"){ return renderToString(createSSRApp({render:()=>h(Button,props,()=>label)})); }
test("native button, type=button default, variant/size classes",async()=>{
  const out=await html({variant:"ghost",size:"sm"});
  assert.match(out,/^<button/); assert.match(out,/type="button"/);
  assert.match(out,/sb-button--ghost/); assert.match(out,/sb-button--sm/); assert.match(out,/Save/);
});
test("loading disables, aria-busy, spinner hidden from AT, label kept",async()=>{
  const out=await html({loading:true});
  assert.match(out,/disabled/); assert.match(out,/aria-busy="true"/);
  assert.match(out,/sb-button__spinner/); assert.match(out,/aria-hidden="true"/); assert.match(out,/Save/);
});
test("disabled and submit type pass through; aria-label for icon-only",async()=>{
  const out=await html({disabled:true,type:"submit","aria-label":"Close"},"×");
  assert.match(out,/disabled/); assert.match(out,/type="submit"/); assert.match(out,/aria-label="Close"/);
});
