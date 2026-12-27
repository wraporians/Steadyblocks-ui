#!/usr/bin/env node
// Build the static docs site into apps/docs/dist/.
import { buildSite } from "./site.mjs";

const { outDir, pages } = buildSite();
console.log(`Steadyblocks docs: built ${pages.length} pages into ${outDir}`);
for (const page of pages) console.log(`  /${page}`);
