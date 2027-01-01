import { test } from "node:test";
import assert from "node:assert/strict";
import { palettes, paletteNames, getTokens, tokensToCssVariables } from "../dist/index.js";
function lum(hex){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
function contrast(a,b){const [x,y]=[lum(a),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test("16 palettes (4 curated + 4 aliases + 8 deprecated), each light and dark",()=>{assert.equal(paletteNames.length,16);for(const n of paletteNames){assert.ok(palettes[n].light);assert.ok(palettes[n].dark);}});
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
  assert.equal(spacing.md,12); assert.equal(radius.control,8); assert.equal(radius.surface,12); assert.equal(radius.small,4);
});
test("status tokens pass AA in both modes",()=>{
  for(const mode of ["light","dark"]){const t=getNativeTokens("comfort-sage",mode);
    for(const [fg,bg] of [["onDanger","danger"],["onSuccess","success"],["onWarning","warning"],["onInfo","info"]])
      assert.ok(contrast(t[fg],t[bg])>=4.5,`${mode} ${fg} on ${bg}`);}
});
import { curatedPaletteNames, deprecatedPaletteNames, getComfortTokens, comfortAttributes, comfortToCssVariables, scalesToCssVariables, statusTokens } from "../dist/index.js";
import { readFileSync } from "node:fs";
test("4 curated palettes Level/Harbour/Graphite/Kiln, 12 deprecated/alias still resolve",()=>{
  assert.deepEqual([...curatedPaletteNames],["level","harbour","graphite","kiln"]);
  assert.equal(deprecatedPaletteNames.length,12);
  for(const n of deprecatedPaletteNames) assert.ok(getTokens(n,"dark").accent,n);
});
test("status colours are in ThemeTokens for web and native alike",()=>{
  for(const mode of ["light","dark"]){const t=getTokens("slate-mono",mode);
    assert.equal(t.danger,statusTokens[mode].danger); assert.equal(t.success,statusTokens[mode].success);
    assert.equal(t.warning,statusTokens[mode].warning); assert.equal(t.info,statusTokens[mode].info);
    const v=tokensToCssVariables(t); assert.equal(v["--sb-danger"],t.danger); assert.equal(v["--sb-on-warning"],t.onWarning);}
});
test("comfort axes: defaults, overrides, attributes and css vars",()=>{
  assert.deepEqual(getComfortTokens(),{density:"comfortable",motion:"full",textSize:"standard",controlHeight:44,controlPaddingInline:16,gap:12,densityScale:1,motionDuration:200,motionDurationFast:120,motionDurationSlow:320,fontScale:1,baseFontSize:16});
  const c=getComfortTokens({density:"spacious",motion:"none",textSize:"larger"});
  assert.equal(c.controlHeight,52); assert.equal(c.motionDuration,0); assert.equal(c.fontScale,1.25);
  assert.deepEqual(comfortAttributes({density:"compact"}),{"data-sb-density":"compact","data-sb-motion":"full","data-sb-text-size":"standard"});
  assert.equal(comfortToCssVariables({textSize:"large"})["--sb-base-font-size"],"18px");
  assert.equal(tokensToCssVariables(getTokens(),{density:"compact"})["--sb-control-height"],"36px");
});
test("scales and comfort axes exist as CSS variables in tokens.css",()=>{
  const css=readFileSync(new URL("../src/tokens.css",import.meta.url),"utf8");
  for(const v of ["--sb-spacing-md:var(--sb-space-3)","--sb-radius-control:8px","--sb-radius-surface:12px","--sb-font-size-md:calc(16px*var(--sb-font-scale))","--sb-border-strong:","--sb-accent-hover:","--sb-surface-sunken:","--sb-info:",
    '[data-sb-density="spacious"]','[data-sb-motion="reduced"]','[data-sb-text-size="larger"]',"prefers-reduced-motion"])
    assert.ok(css.includes(v),v);
  const vars=scalesToCssVariables();
  assert.equal(vars["--sb-spacing-xxl"],"var(--sb-space-6)"); assert.equal(vars["--sb-radius-full"],"999px"); assert.equal(vars["--sb-font-size-title"],"calc(18px * var(--sb-font-scale, 1))"); assert.ok(vars["--sb-space-4"].includes("var(--sb-density-scale")); assert.ok(vars["--sb-text-body"].includes("var(--sb-font-scale"));
});

import { paletteAliases, defaultPalette } from "../dist/index.js";
import { readdirSync } from "node:fs";
test("aliases resolve to the new palettes; default is level",()=>{
  assert.equal(defaultPalette,"level");
  for(const [alias,target] of Object.entries(paletteAliases))
    for(const mode of ["light","dark"]) assert.deepEqual(getTokens(alias,mode),getTokens(target,mode),`${alias}=${target}/${mode}`);
});
test("curated palettes: border-strong/focus >=3:1, accent-hover AA, graphite focus is blue not ink",()=>{
  for(const n of curatedPaletteNames)for(const mode of ["light","dark"]){const t=getTokens(n,mode);
    assert.ok(contrast(t.borderStrong,t.surface)>=3,`${n}/${mode} border-strong ${contrast(t.borderStrong,t.surface).toFixed(2)}`);
    assert.ok(contrast(t.onAccent,t.accentHover)>=4.5,`${n}/${mode} accent-hover`);
    assert.ok(t.surfaceSunken && t.info,`${n}/${mode} new tokens`);}
  assert.notEqual(getTokens("graphite","light").focus,getTokens("graphite","light").accent);
});
test("comfort tokens are consumed by component CSS, hard-coded values are gone",()=>{
  const dir=new URL("../src/",import.meta.url);
  const files=readdirSync(dir).filter(f=>f.endsWith(".css")&&f!=="tokens.css");
  const all=files.map(f=>readFileSync(new URL(f,dir),"utf8")).join("\n");
  for(const v of ["var(--sb-control-height)","var(--sb-control-padding-inline)","var(--sb-gap)",
    "var(--sb-radius-control)","var(--sb-radius-surface)","var(--sb-radius-small)",
    "var(--sb-text-body)","var(--sb-motion-fast)","var(--sb-motion-base)","var(--sb-motion-slow)",
    "var(--sb-border-strong)","var(--sb-accent-hover)","var(--sb-surface-sunken)","var(--sb-info"])
    assert.ok(all.includes(v),v);
  assert.ok(!all.includes(".625rem")&&!all.includes("2.75rem")&&!all.includes(".15s"),"no hard-coded radius/height/duration");
  assert.ok(!/transition:width/.test(all),"progress animates transform, not width");
  assert.match(all,/\.sb-progress__bar\{[^}]*transform-origin:left[^}]*transition:transform var\(--sb-motion-slow\)/);
});
import { createPalette, resolveTheme, validateTheme, contrastRatio, exportThemeCss, exportThemeJson, exportReactNativeTheme, importTailwindTheme } from "../dist/index.js";
test("createPalette merges over a curated base and normalizes hex",()=>{
  const p=createPalette({name:"Acme Brand",base:"harbour",light:{accent:"#ABC"},dark:{accent:"#7fd4ff"},status:{light:{danger:"#900"}}});
  assert.equal(p.id,"acme-brand"); assert.equal(p.light.accent,"#aabbcc");
  assert.equal(p.light.surface,getTokens("harbour","light").surface);
  assert.equal(resolveTheme(p,"light").danger,"#990000");
  assert.equal(resolveTheme(p,"dark",{text:"#fff"}).text,"#ffffff");
  assert.equal(getTokens(p,"dark").accent,"#7fd4ff");
});
test("createPalette rejects invalid colours, tokens and bases loudly",()=>{
  assert.throws(()=>createPalette({light:{accent:"blue"}}),/Invalid colour for light\.accent/);
  assert.throws(()=>createPalette({light:{nope:"#fff"}}),/Unknown token "nope"/);
  assert.throws(()=>createPalette({base:"nope"}),/Unknown base palette/);
});
test("validateTheme receipts pass curated and name custom failures",()=>{
  assert.equal(validateTheme("level").pass,true);
  assert.equal(validateTheme(createPalette({})).receipts.length,30);
  const bad=validateTheme(createPalette({light:{text:"#eeeeee"}}));
  assert.equal(bad.pass,false);
  assert.ok(bad.failures.some(f=>f.mode==="light"&&f.pair==="text/surface"));
  assert.ok(Math.abs(contrastRatio("#000","#fff")-21)<0.01);
});
test("exports: CSS both modes, DTCG JSON, React Native theme",()=>{
  const p=createPalette({name:"Acme",light:{accent:"#0b5e7e"}});
  const css=exportThemeCss(p);
  assert.match(css,/\[data-sb-palette="acme"\]\[data-sb-mode="light"\]/);
  assert.match(css,/\[data-sb-palette="acme"\]\[data-sb-mode="dark"\]/);
  assert.match(css,/--sb-accent: #0b5e7e;/);
  const json=exportThemeJson(p);
  assert.deepEqual(json.acme.light.accent,{$type:"color",$value:"#0b5e7e"});
  assert.equal(exportReactNativeTheme(p).dark.surface,resolveTheme(p,"dark").surface);
});

test("importTailwindTheme maps v3 config + v4 CSS, reports unmapped, validates AA",()=>{
  const v3=importTailwindTheme(`export default { theme:{ extend:{ colors:{
    brand:{50:"#f2f7fc",600:"#1668c4",700:"#0f56a6"}, neutral:{900:"#16233a",200:"#c7d8e8"},
    destructive:"#b3261e", weird:"#123456" }, fontFamily:{sans:["Inter"]} } } }`,{name:"Acme"});
  assert.equal(v3.palette.light.accent,"#1668c4");
  assert.equal(v3.palette.light.accentHover,"#0f56a6");
  assert.equal(v3.palette.light.text,"#16233a");
  assert.equal(v3.palette.status.light.danger,"#b3261e");
  assert.ok(v3.unmapped.includes("weird"));
  assert.ok(v3.notes.some(n=>n.includes("fontFamily")));
  assert.equal(v3.validation.receipts.length,30);
  const v4=importTailwindTheme(`@theme { --color-primary: #0b5e7e; --color-background: #ffffff; --color-foreground: #12202a; }`);
  assert.equal(v4.palette.light.accent,"#0b5e7e");
  assert.equal(v4.palette.light.surface,"#ffffff");
  assert.throws(()=>importTailwindTheme(""),/Empty Tailwind/);
  assert.throws(()=>importTailwindTheme("colors: {}"),/No hex colours/);
  const bad=importTailwindTheme(`--color-foreground:#eeeeee; --color-background:#ffffff;`);
  assert.equal(bad.validation.pass,false);
  assert.ok(bad.validation.failures.some(f=>f.pair==="text/surface"));
});
