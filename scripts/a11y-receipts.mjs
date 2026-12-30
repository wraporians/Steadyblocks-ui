// Accessibility receipts checklist generator (node stdlib only).
//
// Generates docs/a11y-receipts.md: one row per registry component for
// the axe run and the screen-reader pass that gate the next release
// (see docs/release.md). It records nothing as passed: every cell
// starts "not run" and a human fills date, tool/version, result and
// issue link after actually running the check. Re-running preserves
// filled cells for components still in the registry.
//
// Usage: node scripts/a11y-receipts.mjs [--check]
//   --check  fail if the committed file is missing a component row.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';


const header = `# Accessibility receipts

Status: **not run yet.** This file is the release gate checklist, not a
result. A cell becomes a receipt only when it names the date, the tool
and version (axe) or screen reader + browser/OS, and the outcome.
"Pass" without those three is not a receipt and must not be published
as one. Plan and protocol: docs/release.md, "Accessibility receipts
gate".

Gate for the next release: every component below has an axe receipt
(Storybook story, light + dark, zero serious/critical violations or a
linked issue per violation) and a screen-reader receipt (VoiceOver +
Safari or NVDA + Chrome on web; TalkBack on React Native for the
native equivalents). Keyboard-only traversal is part of the
screen-reader pass, not a separate claim.

| Component | axe (date · tool/version · result) | Screen reader (date · reader/browser · result) |
| --- | --- | --- |
`;

export function buildReceipts(components, existing = '') {
  const filled = new Map();
  for (const line of existing.split('\n')) {
    const m = line.match(/^\| ([a-z0-9-]+) \| (.*) \| (.*) \|$/);
    if (m) filled.set(m[1], [m[2], m[3]]);
  }
  const rows = components.map((c) => {
    const [axe, sr] = filled.get(c.name) ?? ['not run', 'not run'];
    return `| ${c.name} | ${axe} | ${sr} |`;
  });
  return { rows, body: header + rows.join('\n') + '\n' };
}

export function missingRows(components, existing) {
  return components.filter((c) => !existing.includes(`| ${c.name} |`));
}

export function run(root, argv) {
  const registry = JSON.parse(readFileSync(join(root, 'registry/registry.json'), 'utf8'));
  const components = registry.components ?? registry;
  const out = join(root, 'docs/a11y-receipts.md');
  const existing = existsSync(out) ? readFileSync(out, 'utf8') : '';
  const { rows, body } = buildReceipts(components, existing);
  if (argv.includes('--check')) {
    const missing = missingRows(components, existing);
    if (missing.length) {
      console.error(`a11y receipts: ${missing.length} component(s) missing rows: ${missing.map((c) => c.name).join(', ')}`);
      return 1;
    }
    const done = rows.filter((r) => !r.includes('not run')).length;
    console.log(`a11y receipts: ${components.length} rows, ${done} with a recorded result, ${components.length - done} not run`);
    return 0;
  }
  writeFileSync(out, body);
  console.log(`a11y receipts: wrote ${components.length} rows to docs/a11y-receipts.md (filled cells preserved)`);
  return 0;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) process.exit(run(fileURLToPath(new URL('..', import.meta.url)), process.argv.slice(2)));
