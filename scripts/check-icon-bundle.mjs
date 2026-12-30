#!/usr/bin/env node
/**
 * Bundle guard: importing one individual icon must not pull the other 199.
 * Bundles a fixture importing HomeIcon from the built React package with
 * esbuild (react external) and asserts unrelated icon names are absent and
 * the bundle stays small. Also asserts the dynamic Icon name lookup is the
 * documented full-set path (present, larger) so the trade-off stays honest.
 * Requires built packages: pnpm build first. Run: pnpm check:icon-bundle
 */
import { build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function bundle(entry) {
  const result = await build({
    stdin: { contents: entry, resolveDir: root, loader: "js" },
    bundle: true,
    treeShaking: true,
    write: false,
    format: "esm",
    platform: "browser",
    external: ["react", "react-dom"],
    logLevel: "silent",
  });
  return result.outputFiles[0].text;
}

export async function checkIconBundle() {
  const single = await bundle(
    'import { HomeIcon } from "./packages/react/dist/index.js"; console.log(HomeIcon);',
  );
  const leaked = ["rocket", "piggy-bank", "snowflake", "accessibility", "chart-pie"]
    .filter((name) => single.includes(`"${name}"`));
  const full = await bundle(
    'import { Icon } from "./packages/react/dist/index.js"; console.log(Icon);',
  );
  return {
    singleBytes: single.length,
    fullBytes: full.length,
    leaked,
    ok: leaked.length === 0 && single.length < 30_000 && full.length > single.length * 3,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await checkIconBundle();
  console.log(
    `icon bundle: HomeIcon ${result.singleBytes} B, dynamic Icon ${result.fullBytes} B, `
    + `leaked names: ${result.leaked.join(", ") || "none"}`,
  );
  if (!result.ok) {
    console.error("icon bundle guard FAILED: individual import is not tree-shaken");
    process.exit(1);
  }
}
