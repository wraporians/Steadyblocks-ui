// Publish the monorepo registry as https://steadyblocks.dev/registry.json.
// Single source: registry/registry.json at the repo root, copied into dist
// at build time so the hosted copy can never drift from the packages.
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
copyFileSync(join(root, '..', '..', 'registry', 'registry.json'), join(root, 'dist', 'registry.json'));
console.log('registry.json copied to dist');
