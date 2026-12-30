'use strict';const assert=require('assert');const {review,toMarkdown,aiExplain}=require('../src/review');
const diff=`diff --git a/src/App.tsx b/src/App.tsx
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -1,5 +1,6 @@
-  if (!user) return null;
-  return <img alt="logo" src={logo} />;
+  return <div onClick={go}><img src={logo} /></div>;
+  const el = <div dangerouslySetInnerHTML={{__html: html}} />;
diff --git a/src/App.test.tsx b/src/App.test.tsx
--- a/src/App.test.tsx
+++ b/src/App.test.tsx
@@ -1,3 +1,2 @@
-  it('renders logo', () => {});
`;
const f=review(diff);const ids=f.map(x=>x.ruleId);
for(const id of ['a11y/img-alt','a11y/clickable-div','security/dangerous-html','regression/removed-test','regression/removed-a11y'])
  assert(ids.includes(id),`missing ${id}: ${ids}`);
assert(toMarkdown(f).includes('blocked'));
assert(toMarkdown(f,[],true).includes('never blocks merge'));
assert(!toMarkdown(f,[],true).includes('blocked'));
assert.equal(review(diff,{ignore:['src/']}).length,0);
// Triage of the 5 advisory warnings on the v0.2.0 release PR: all false
// positives. Sync IO in a test, an interface declaration, a subscription
// helper returning cleanup, and test mocks must not flag — while the real
// patterns in production code still do.
const fpDiff=`diff --git a/packages/mcp/test/tools.test.mjs b/packages/mcp/test/tools.test.mjs
--- a/packages/mcp/test/tools.test.mjs
+++ b/packages/mcp/test/tools.test.mjs
@@ -180,1 +180,2 @@
+  const v = JSON.parse(readFileSync(join(here, "registry.json"), "utf8")).version;
diff --git a/packages/react-native/src/logic.ts b/packages/react-native/src/logic.ts
--- a/packages/react-native/src/logic.ts
+++ b/packages/react-native/src/logic.ts
@@ -893,1 +893,9 @@
+export interface ReduceMotionSource {
+  addEventListener(
+    event: "reduceMotionChanged",
+    listener: (value: boolean) => void,
+  ): { remove(): void };
+}
+export function subscribeReduceMotion(source, onChange) {
+  const sub = source.addEventListener("reduceMotionChanged", onChange);
+  return () => { sub.remove(); };
+}
diff --git a/packages/react-native/test/display.test.mjs b/packages/react-native/test/display.test.mjs
--- a/packages/react-native/test/display.test.mjs
+++ b/packages/react-native/test/display.test.mjs
@@ -43,1 +43,3 @@
+  const source = { addEventListener: (event, fn) => ({ remove: () => {} }) };
+  const late = { addEventListener: () => ({ remove: () => {} }) };
diff --git a/scripts/build.mjs b/scripts/build.mjs
--- a/scripts/build.mjs
+++ b/scripts/build.mjs
@@ -1,1 +1,2 @@
+const cfg = readFileSync("config.json", "utf8");
`;
assert.equal(review(fpDiff).length,0,`false positives: ${JSON.stringify(review(fpDiff))}`);
const realDiff=`diff --git a/src/App.tsx b/src/App.tsx
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -1,1 +1,4 @@
+  window.addEventListener("resize", onResize);
+  const id = setInterval(tick, 1000);
+  const cfg = readFileSync("config.json", "utf8");
`;
const realIds=review(realDiff).map(x=>x.ruleId);
assert.equal(realIds.filter(id=>id==='react/effect-no-cleanup').length,2,`real leaks must flag: ${realIds}`);
assert(realIds.includes('perf/sync-io'),`real sync IO must flag: ${realIds}`);
(async()=>{
 const off=await aiExplain(f,diff,{});assert.equal(off.advisory.length,0);
 const fake=async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({advisory:[{ruleId:'a11y/img-alt',note:'screen readers'},{ruleId:'invented/rule',note:'x'}]})}}]})});
 const on=await aiExplain(f,diff,{REVIEW_AI_API_KEY:'k'},fake);
 assert.equal(on.advisory.length,1);assert.equal(on.advisory[0].blocking,false);
 console.log(`PASS ${f.length} findings: ${[...new Set(ids)].join(', ')}`);
})();
