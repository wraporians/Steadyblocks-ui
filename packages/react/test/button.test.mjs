import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../dist/index.js";
const html=(props,label="Save")=>renderToStaticMarkup(createElement(Button,props,label));
test("native button, type=button default, variant/size classes",()=>{
  const out=html({variant:"secondary",size:"lg"});
  assert.match(out,/^<button/); assert.match(out,/type="button"/);
  assert.match(out,/sb-button--secondary/); assert.match(out,/sb-button--lg/); assert.match(out,/Save/);
});
test("loading disables, aria-busy, spinner hidden from AT, label kept",()=>{
  const out=html({loading:true});
  assert.match(out,/disabled/); assert.match(out,/aria-busy="true"/);
  assert.match(out,/sb-button__spinner/); assert.match(out,/aria-hidden="true"/); assert.match(out,/Save/);
});
test("disabled, submit type and aria-label pass through",()=>{
  const out=html({disabled:true,type:"submit","aria-label":"Close"},"×");
  assert.match(out,/disabled/); assert.match(out,/type="submit"/); assert.match(out,/aria-label="Close"/);
});
test("custom className merges with token classes",()=>{
  assert.match(html({className:"extra"}),/sb-button sb-button--primary sb-button--md extra/);
});
