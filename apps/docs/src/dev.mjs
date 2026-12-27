#!/usr/bin/env node
// Build, then serve apps/docs/dist/ with the Node stdlib HTTP server.
// No watch mode: re-run (or `pnpm --filter @steadyblocks/docs build`) after edits.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { buildSite } from "./site.mjs";

const { outDir, pages } = buildSite();
const port = Number(process.env.PORT ?? 4321);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = normalize(join(outDir, pathname));
    if (!file.startsWith(outDir)) throw new Error("outside dist");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  }
});

server.listen(port, () => {
  console.log(`Steadyblocks docs: ${pages.length} pages built, serving ${outDir}`);
  console.log(`  http://localhost:${port}/`);
});
