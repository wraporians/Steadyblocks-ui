import { test } from "node:test";
import assert from "node:assert/strict";
import { palettes, paletteNames, getTokens, tokensToCssVariables } from "../dist/index.js";
function lum(hex){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
function contrast(a,b){const [x,y]=[lum(a),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test("12 palettes, each light and dark",()=>{assert.equal(paletteNames.length,12);for(const n of paletteNames){assert.ok(palettes[n].light);assert.ok(palettes[n].dark);}});
test("all palettes pass WCAG AA text contrast in both modes",()=>{
  for(const n of paletteNames)for(const mode of ["light","dark"]){const t=getTokens(n,mode);
    for(const [fg,bg] of [["text","surface"],["muted","surface"],["text","surfaceRaised"],["muted","surfaceRaised"],["onAccent","accent"],["accent","surface"]])
      assert.ok(contrast(t[fg],t[bg])>=4.5,`${n}/${mode} ${fg} on ${bg}: ${contrast(t[fg],t[bg]).toFixed(2)}`);
    assert.ok(contrast(t.focus,t.surface)>=3,`${n}/${mode} focus ring`);
  }});
test("css variables use semantic names",()=>{const v=tokensToCssVariables(getTokens());assert.ok(v["--wc-surface"]);assert.ok(v["--wc-on-accent"]);});
import { getNativeTokens, paletteNames as nativePalettes, spacing, radius } from "../dist/index.js";
test("native tokens are plain JS for every palette/mode, danger AA",()=>{
  for(const n of nativePalettes)for(const mode of ["light","dark"]){const t=getNativeTokens(n,mode);
    assert.match(t.surface,/^#[0-9a-f]{6}$/i); assert.ok(contrast(t.onDanger,t.danger)>=4.5,`${n}/${mode} danger`);
    assert.ok(contrast(t.danger,t.surfaceRaised)>=3,`${n}/${mode} danger border`);}
  assert.equal(spacing.md,12); assert.equal(radius.md,10);
});
test("status tokens pass AA in both modes",()=>{
  for(const mode of ["light","dark"]){const t=getNativeTokens("comfort-sage",mode);
    for(const [fg,bg] of [["onDanger","danger"],["onSuccess","success"],["onWarning","warning"]])
      assert.ok(contrast(t[fg],t[bg])>=4.5,`${mode} ${fg} on ${bg}`);}
});
