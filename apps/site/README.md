# Steadyblocks site — steadyblocks.dev

Vite + React + TypeScript SPA in the Steadyblocks-ui monorepo. One repo,
one source of truth: the catalogue comes from `registry/registry.json`,
component descriptions from `docs/components/*.md`, and every live example
is generated from `packages/react/stories/*.stories.tsx`.

## Dogfooding rule

The site depends on the **published** packages, pinned exact:

```json
"@steadyblocks/react": "0.1.0",
"@steadyblocks/tokens": "0.1.0"
```

Root `.npmrc` sets `link-workspace-packages=false`, so pnpm resolves these
from npm, never from the workspace. What visitors see is what installing
gets them. Upgrading the site to a new release is a deliberate version bump
in `apps/site/package.json` after that version is published — the examples
then prove the new artifact before the docs claim it.

## Examples

`pnpm --filter @steadyblocks/site generate:examples` regenerates
`src/examples/<slug>.tsx` from the React stories (import source rewritten
to `@steadyblocks/react`). All 66 components have a live example,
lazy-loaded per component page; the Code tab shows the story source.
Generated files are committed — edit the story, re-run, commit both.
Button/Input/Dialog/Tabs additionally have hand-written examples in
`src/ui.tsx` (variants, validation, modal, keyboard), also on the
published package. The homepage bench form is built from the package too.

## Routes

`/` comfort bench + receipts · `/components` searchable catalogue ·
`/components/:slug` live example, install, usage, comfort, keyboard,
accessibility, props · `/themes` · `/docs/:slug` (getting-started,
theming, accessibility, agents, versions, migration) · `/playground` ·
`/blocks` · `/pricing`. Machine-readable: `/llms.txt` and
`/registry.json` (copied from the repo registry at build time).

## Commands

```bash
pnpm --filter @steadyblocks/site dev       # generate examples + vite
pnpm --filter @steadyblocks/site build     # examples + tsc + vite + sitemap (79) + registry.json
pnpm --filter @steadyblocks/site check     # catalogue, copy truth, SPA fallback, NFR budgets/headers
pnpm --filter @steadyblocks/site preview   # serve dist/
```

## Deploy (Cloudflare Workers static assets)

Point the Worker at this monorepo: root directory `apps/site`, build
command `pnpm install --frozen-lockfile && pnpm --filter @steadyblocks/site build`
(run from repo root if the dashboard allows; otherwise
`cd ../.. && pnpm install --frozen-lockfile && pnpm --filter @steadyblocks/site build`),
output directory `apps/site/dist`. SPA fallback comes from
`wrangler.toml` (`not_found_handling = "single-page-application"`) — never
add a `public/_redirects` `/*` rule, it loops on Workers. Branch preview
builds run `npx wrangler preview`, which requires the top-level
`previews = { }` block in `wrangler.toml` (empty: this Worker has no
vars/bindings/secrets, assets and compatibility settings stay top-level)
and `wrangler` ≥ 4.135.0 in `apps/site` devDependencies — the site check
guards both. Verify a deep
link refresh (`/components/button`), `/registry.json`, and dark mode
after deploy. The old `wraporians/steadyblocks` site repo is archived
only after this deploy is verified live; rollback is pointing the Worker
back at that repo. Redeploy: Workers Builds has no retry button for a
settings change — any commit to `main` triggers a fresh build with the
new settings, so land the settings change first, then push.

## NFR

- JS/CSS gzip budgets enforced in `scripts/check.mjs` (lazy example
  chunks excluded from the initial-load budget, counted separately).
- Skip link, `aria-current`, focus-visible, reduced-motion +
  forced-colors CSS, contrast receipts on `/themes`.
- CSP `default-src 'self'` with sha256 for the inline comfort script
  (check recomputes it), frame-ancestors none, nosniff, referrer and
  permissions policies in `public/_headers`. HSTS at zone level.
- No analytics, no cookies; `localStorage` comfort prefs only.
- Soft-404 for unknown paths (SPA fallback), og:image SVG — ship a
  1200×630 PNG before announcing.
