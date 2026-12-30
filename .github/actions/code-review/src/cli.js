#!/usr/bin/env node
'use strict';
const fs=require('fs');const {execSync}=require('child_process');
const {review,aiExplain,toMarkdown}=require('./review');
async function main(){
 const args=process.argv.slice(2);const opt=n=>{const i=args.indexOf(n);return i>=0?args[i+1]:undefined;};
 let diff='';
 if(opt('--diff-file'))diff=fs.readFileSync(opt('--diff-file'),'utf8');
 else{const base=opt('--base')||'origin/main';diff=execSync(`git diff ${base}...HEAD`,{encoding:'utf8',maxBuffer:50*1024*1024});}
 const config=opt('--config')?JSON.parse(fs.readFileSync(opt('--config'),'utf8')):{};
 const findings=review(diff,config);
 let advisory=[];try{advisory=(await aiExplain(findings,diff)).advisory;}catch(e){console.error('AI layer skipped:',e.message);}
 const failOn=opt('--fail-on')||'error';const rank={info:1,warning:2,error:3};
 if(!['none','info','warning','error'].includes(failOn)){console.error(`--fail-on must be none|info|warning|error, got ${failOn}`);process.exit(2);}
 const format=opt('--format')||'markdown';
 if(format==='json')console.log(JSON.stringify({findings,advisory,gate:failOn==='none'?'advisory':findings.some(f=>rank[f.severity]>=rank[failOn])?'blocked':'passed'},null,2));
 else console.log(toMarkdown(findings,advisory,failOn==='none'));
 process.exit(failOn!=='none'&&findings.some(f=>rank[f.severity]>=rank[failOn])?1:0);
}
main();
