// Generate live site examples from the React stories (single source).
// Story JSX is reused verbatim; only the import source changes, from the
// workspace source to the published @steadyblocks/react@0.1.0 package, so
// every example on steadyblocks.dev proves the real npm artifact.
// Output: src/examples/<slug>.tsx (lazy-loaded per component page) plus
// src/examples/index.ts. Generated files are committed so typecheck and
// review see exactly what ships; re-run after story changes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const storiesDir = join(root, '..', '..', 'packages', 'react', 'stories');
const outDir = join(root, 'src', 'examples');
mkdirSync(outDir, { recursive: true });

// Preferred story per component when the first export is too thin.
const PREFERRED = {
  button: 'Sizes',
  badge: 'Variants',
  alert: 'Variants',
  avatar: 'Sizes',
  checkbox: 'Sizes',
  switch: 'Sizes',
  slider: 'Sizes',
  toggle: 'Sizes',
  kbd: 'Sizes',
  spinner: 'Sizes',
  sidebar: 'Expanded',
};

// Stories for exports not yet in the pinned published package cannot run on
// the site (it dogfoods the npm artifact, not workspace source). Strip them
// from the generated example until the site pin bumps past the release that
// ships them, then delete the entry. SkeletonRegion lands after 0.1.0.
const UNRELEASED_STORIES = { skeleton: ['Handoff'] };

function stripUnreleased(slug, src) {
  const names = UNRELEASED_STORIES[slug];
  if (!names) return src;
  for (const name of names) {
    const start = src.indexOf(`export const ${name}`);
    if (start === -1) throw new Error(`unreleased story ${name} not found in ${slug}`);
    const next = src.indexOf('\nexport const ', start + 1);
    src = (src.slice(0, start) + (next === -1 ? '' : src.slice(next + 1))).trimEnd() + '\n';
  }
  // Prune named imports the stripped story was the only user of.
  const body = src.replace(/^import .*;$/gm, '');
  return src.replace(/^import \{([^}]*)\} from ("[^"]+");$/gm, (line, specs, from) => {
    const kept = specs.split(',').map((x) => x.trim()).filter(Boolean)
      .filter((spec) => new RegExp(`\\b${spec.split(' as ').pop()}\\b`).test(body));
    return kept.length ? `import { ${kept.join(', ')} } from ${from};` : '';
  }).replace(/\n{3,}/g, '\n\n');
}

const files = readdirSync(storiesDir).filter((f) => f.endsWith('.stories.tsx')).sort();
const slugs = [];
const seenCode = new Map();
for (const file of files) {
  const slug = file.replace('.stories.tsx', '');
  slugs.push(slug);
  let src = readFileSync(join(storiesDir, file), 'utf8');
  src = src.replaceAll('"../src/index.js"', '"@steadyblocks/react"');
  src = src.replace(/^export default .*;$/m, '');
  src = stripUnreleased(slug, src);
  const exports = [...src.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
  if (!exports.length) throw new Error(`no story export in ${file}`);
  const chosen = PREFERRED[slug] && exports.includes(PREFERRED[slug]) ? PREFERRED[slug] : exports[0];
  // Code shown on the page: imports + helpers + the chosen story only.
  const lines = src.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`export const ${chosen}`));
  const next = lines.findIndex((l, i) => i > start && l.startsWith('export const '));
  const head = lines.slice(0, lines.findIndex((l) => l.startsWith('export const '))).join('\n').trim();
  const body = lines.slice(start, next === -1 ? undefined : next).join('\n').trim()
    .replace(`export const ${chosen}`, 'export const Example');
  const code = `${head}\n\n${body}\n`;
  // Mapping guards (2026-12-30 review): a generated example must be unique
  // and must actually render a component it imports from the package, so a
  // slug/story mix-up fails generation instead of shipping a wrong preview.
  if (seenCode.has(code)) throw new Error(`duplicate example CODE: ${slug} duplicates ${seenCode.get(code)}`);
  seenCode.set(code, slug);
  const imported = [...code.matchAll(/import \{([^}]+)\} from "@steadyblocks\/react"/g)]
    .flatMap((m) => m[1].split(',').map((n) => n.trim()).filter(Boolean));
  if (!imported.length) throw new Error(`${slug}: CODE imports nothing from @steadyblocks/react`);
  // Helpers defined above the story are part of CODE, so scan all of it.
  if (!imported.some((n) => new RegExp(`<${n}[\\s/>]`).test(code)))
    throw new Error(`${slug}: chosen story ${chosen} renders none of its @steadyblocks/react imports (${imported.join(', ')})`);
  if (!code.includes('export const Example')) throw new Error(`${slug}: CODE missing Example export`);
  // First impression guard (2026-12-30 Sidebar review): the chosen site
  // example must not open collapsed/empty/closed. Overlay triggers are fine
  // (trigger visible); a collapsed rail or empty data set is not.
  if (/^(Collapsed|Empty|Closed|Hidden)$/.test(chosen))
    throw new Error(`${slug}: chosen story ${chosen} opens collapsed/empty; pick an expanded/populated story in PREFERRED`);
  if (/defaultCollapsed(?!=\{false\})/.test(code))
    throw new Error(`${slug}: chosen example defaults collapsed; site examples open expanded`);
  if (/\b(data|rows|questions|steps)=\{\[\]\}/.test(code))
    throw new Error(`${slug}: chosen example renders empty data; pick a populated story in PREFERRED`);
  const module_ = `// Generated by scripts/generate-examples.mjs from packages/react/stories/${file}.\n// Do not hand-edit; edit the story and re-run pnpm --filter @steadyblocks/site generate:examples.\n${src.trim()}\n\nexport const CODE = ${JSON.stringify(code)};\nexport default ${chosen};\n`;
  writeFileSync(join(outDir, `${slug}.tsx`), module_);
}

const index = `// Generated by scripts/generate-examples.mjs — lazy example modules per slug.
import type { ComponentType } from 'react';

export type ExampleModule = { default: ComponentType; CODE: string };

export const EXAMPLE_LOADERS: Record<string, () => Promise<ExampleModule>> = {
${slugs.map((s) => `  '${s}': () => import('./${s}'),`).join('\n')}
};
`;
writeFileSync(join(outDir, 'index.ts'), index);
console.log(`examples: ${slugs.length} generated from stories`);
