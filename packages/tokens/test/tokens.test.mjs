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
test("css variables use semantic names",()=>{const v=tokensToCssVariables(getTokens());assert.ok(v["--sb-surface"]);assert.ok(v["--sb-on-accent"]);});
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
import { curatedPaletteNames, deprecatedPaletteNames, getComfortTokens, comfortAttributes, comfortToCssVariables, scalesToCssVariables, statusTokens } from "../dist/index.js";
import { readFileSync } from "node:fs";
test("4 curated palettes, 8 deprecated still resolve",()=>{
  assert.deepEqual([...curatedPaletteNames],["comfort-sage","ocean-depth","slate-mono","terracotta"]);
  assert.equal(deprecatedPaletteNames.length,8);
  for(const n of deprecatedPaletteNames) assert.ok(getTokens(n,"dark").accent,n);
});
test("status colours are in ThemeTokens for web and native alike",()=>{
  for(const mode of ["light","dark"]){const t=getTokens("slate-mono",mode);
    assert.equal(t.danger,statusTokens[mode].danger); assert.equal(t.success,statusTokens[mode].success);
    assert.equal(t.warning,statusTokens[mode].warning);
    const v=tokensToCssVariables(t); assert.equal(v["--sb-danger"],t.danger); assert.equal(v["--sb-on-warning"],t.onWarning);}
});
test("comfort axes: defaults, overrides, attributes and css vars",()=>{
  assert.deepEqual(getComfortTokens(),{density:"comfortable",motion:"full",textSize:"standard",controlHeight:44,controlPaddingInline:16,gap:12,motionDuration:200,motionDurationFast:120,fontScale:1,baseFontSize:16});
  const c=getComfortTokens({density:"spacious",motion:"none",textSize:"larger"});
  assert.equal(c.controlHeight,52); assert.equal(c.motionDuration,0); assert.equal(c.fontScale,1.25);
  assert.deepEqual(comfortAttributes({density:"compact"}),{"data-sb-density":"compact","data-sb-motion":"full","data-sb-text-size":"standard"});
  assert.equal(comfortToCssVariables({textSize:"large"})["--sb-base-font-size"],"18px");
  assert.equal(tokensToCssVariables(getTokens(),{density:"compact"})["--sb-control-height"],"36px");
});
test("scales and comfort axes exist as CSS variables in tokens.css",()=>{
  const css=readFileSync(new URL("../src/tokens.css",import.meta.url),"utf8");
  for(const v of ["--sb-spacing-md:12px","--sb-radius-md:10px","--sb-font-size-md:16px",
    '[data-sb-density="spacious"]','[data-sb-motion="reduced"]','[data-sb-text-size="larger"]',"prefers-reduced-motion"])
    assert.ok(css.includes(v),v);
  const vars=scalesToCssVariables();
  assert.equal(vars["--sb-spacing-xxl"],"24px"); assert.equal(vars["--sb-radius-full"],"999px"); assert.equal(vars["--sb-font-size-title"],"18px");
});
