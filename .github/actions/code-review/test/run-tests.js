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
(async()=>{
 const off=await aiExplain(f,diff,{});assert.equal(off.advisory.length,0);
 const fake=async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({advisory:[{ruleId:'a11y/img-alt',note:'screen readers'},{ruleId:'invented/rule',note:'x'}]})}}]})});
 const on=await aiExplain(f,diff,{REVIEW_AI_API_KEY:'k'},fake);
 assert.equal(on.advisory.length,1);assert.equal(on.advisory[0].blocking,false);
 console.log(`PASS ${f.length} findings: ${[...new Set(ids)].join(', ')}`);
})();
