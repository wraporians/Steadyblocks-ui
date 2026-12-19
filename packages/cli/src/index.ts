#!/usr/bin/env node
const [cmd,...rest]=process.argv.slice(2);
if(cmd==='add')console.log(`wrapcraft: add ${rest[0]??'<component>'} (scaffold)`);
else if(cmd==='init')console.log('wrapcraft: init (scaffold)');
else if(cmd==='migrate')console.log('wrapcraft: migrate (scaffold)');
else console.log('Usage: wrapcraft <init|add|migrate>');
