# Publish dry-run verification (2026-12-27)

> **Status update (2026-12-29):** this is the historical record of the
> 2026-12-27 dry run, when every package was at `0.0.0`. Since then version
> `0.1.0` has been prepared (no tag, nothing published), Dialog shipped in
> React Native (66 of 66 in React, Vue and React Native), provenance-from-CI
> was decided and `publishConfig.provenance` set on all seven packages, the
> CI and release workflows were applied (`.github/workflows/ci.yml`,
> `.github/workflows/release.yml`), and the repository was made public.
> The "Remaining manual publish steps" at the end of this file are
> superseded by the one-time setup in `docs/release.md`; the findings,
> commands and tarball results below stand as recorded on 2026-12-27.

Scope: verify that the seven publishable packages would pack correctly for a
first npm release. **Nothing was published, tagged or renamed.** Registry is
66 of 66 components; every package and the registry are at `0.0.0`.
Root (`steadyblocks`) and `apps/*` are `private: true` and are not publishable.

Publishable packages: `@steadyblocks/core`, `@steadyblocks/tokens`,
`@steadyblocks/react`, `@steadyblocks/vue`, `@steadyblocks/react-native`,
`@steadyblocks/cli`, `@steadyblocks/mcp`.

## Exact commands run

Run in a copy of merged `main` without `node_modules` (Node v24.22.1,
npm 10.9.4; pnpm was not available in that environment, so pnpm-only gate
commands below are listed as not run, not as passed):

```console
$ node scripts/audit-prepublish.mjs          # exit 0, AUDIT PASS (WARN/SKIP remain)
$ node scripts/release.mjs --bump minor      # dry-run plan 0.0.0 -> 0.1.0, tag v0.1.0, nothing written
$ node --test "scripts/test/*.test.mjs"      # 9 pass, 0 fail
$ (cd packages/<pkg> && npm pack --dry-run --json)   # per package, before and after the fixes below
```

Also verified programmatically per package: every `exports` / `main` /
`types` / `bin` target exists on disk and inside the packed tarball
(core 134 targets, react/vue/react-native 34 each, tokens 19, cli/mcp 4
each — none missing), versions all match the registry (`0.0.0`), and no
secret patterns, sourcemaps or `sourceMappingURL` comments are in `dist`.

## Findings before the fix

`npm pack --dry-run` succeeded for all seven packages, but the tarballs were
not publishable as-is:

| Package | Files | Packed | Problem |
| --- | ---: | ---: | --- |
| `@steadyblocks/cli` | 13 | 41.7 KB | `src/`, `test/`, `scripts/` included; no README/LICENSE |
| `@steadyblocks/core` | 220 | 127.0 KB | `src/`, `test/` included; no README/LICENSE |
| `@steadyblocks/mcp` | 9 | 54.3 KB | `src/`, `test/`, `tsconfig.json` included; no README/LICENSE |
| `@steadyblocks/react` | 134 | 139.3 KB | `src/`, `test/`, `stories/` included; no README/LICENSE |
| `@steadyblocks/react-native` | 85 | 123.8 KB | `src/`, `test/`, `stories/` included; no README/LICENSE |
| `@steadyblocks/tokens` | 33 | 28.2 KB | `src/*.ts` + `test/` included; no README/LICENSE |
| `@steadyblocks/vue` | 134 | 130.4 KB | `src/`, `test/`, `stories/` included; no README/LICENSE |

Root cause: no package declared `files`, `repository`, `homepage`, `bugs`,
`keywords` or `publishConfig`. Without `publishConfig.access: "public"`, a
first publish of these scoped packages would default to restricted access.
Without per-package `README.md`/`LICENSE`, the npm pages would be blank and
the tarballs would carry no licence text (the root `LICENSE` is not packed
into workspace packages).

What was already correct: `license: "MIT"` on all seven, `main`/`types`/
`exports` complete with types for every subpath, `bin` entries with shebangs
for cli/mcp, peer dependencies declared (react, react-native, vue),
`sideEffects` declared, zero third-party runtime dependencies, and one
shared version everywhere.

## Fixes in this change

Per publishable package (`packages/*/package.json`):

- `files: ["dist"]` — tokens additionally `src/*.css`, because its CSS
  exports (`@steadyblocks/tokens/tokens.css` etc.) point at `src/*.css`;
  `src/index.ts` is not packed.
- `repository` (with `directory`), `homepage`, `bugs`, `keywords`.
- `publishConfig: { "access": "public" }` — the pre-publish audit's
  `publish-config` check now PASSes instead of WARNing. Provenance is
  deliberately not set: it requires a CI OIDC publish flow (see below).
- `engines: { "node": ">=18" }` on `@steadyblocks/cli` and `@steadyblocks/mcp`
  (the two Node executables).
- `prepublishOnly: "pnpm run build"` so a publish cannot ship a stale or
  missing `dist` (`dist` is gitignored). Note this guards publish, not
  `npm pack` — build before packing manually.

Plus a short honest pre-release `README.md` and a copy of the root MIT
`LICENSE` in each package. No source, version or name changes.

## Results after the fix

| Package | Files | Packed | Unpacked | Tarball contents |
| --- | ---: | ---: | ---: | --- |
| `@steadyblocks/cli` | 9 | 21.9 KB | 140.7 KB | `dist/` (6) + README + LICENSE + package.json |
| `@steadyblocks/core` | 139 | 65.0 KB | 257.1 KB | `dist/` (136) + README + LICENSE + package.json |
| `@steadyblocks/mcp` | 7 | 25.4 KB | 109.8 KB | `dist/` (4) + README + LICENSE + package.json |
| `@steadyblocks/react` | 37 | 50.6 KB | 269.1 KB | `dist/` (34) + README + LICENSE + package.json |
| `@steadyblocks/react-native` | 39 | 56.5 KB | 327.0 KB | `dist/` (36) + README + LICENSE + package.json |
| `@steadyblocks/tokens` | 22 | 21.4 KB | 132.2 KB | `dist/` (2) + `src/*.css` (17) + README + LICENSE + package.json |
| `@steadyblocks/vue` | 37 | 50.9 KB | 461.5 KB | `dist/` (34) + README + LICENSE + package.json |

No `src/` TypeScript, `test/`, `stories/`, tsconfig or secret-bearing files
remain in any tarball. Audit still PASSes (exit 0) and the release dry-run
plan is unchanged. Sizes above are for the `dist` built from merged `main`;
a fresh clone has no `dist` until `pnpm build` runs, and with the `files`
whitelist an unbuilt pack would contain only README/LICENSE/package.json —
always build first.

## Remaining manual publish steps (maintainer only)

1. **Name/scope decision first.** Publishing under `@steadyblocks/*` while a
   rename is still open would make the rename a breaking migration for
   consumers. Confirm the final name and that the npm scope/organisation is
   owned by your account (with 2FA) before any publish; scope ownership and
   name availability were not checked here — no publish was attempted.
2. **Full gate with pnpm installed:** `pnpm install --frozen-lockfile`,
   `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm test:scripts`,
   `pnpm lint`, `pnpm lint:root`, `pnpm build-storybook`, `pnpm docs:build`,
   `pnpm audit` (online), `pnpm audit:prepublish`, plus the manual
   axe/keyboard/device checks. The audit's WARN/SKIP items (coverage,
   SonarQube, axe/device, Dialog not in React Native, planned adapters)
   remain open by design — see `docs/release.md`.
3. **Version bump:** `pnpm release -- --bump minor --execute` on clean
   `main` (commits + local tag `v0.1.0`; never publishes or pushes). Do not
   publish `0.0.0`.
4. **Publish with pnpm, not npm.** Runtime dependencies are `workspace:*`
   (react/vue/react-native/mcp depend on core/tokens/cli); pnpm rewrites
   those to the real version at publish/pack time, plain `npm publish`
   does not and would ship broken `workspace:*` ranges. Publish in
   dependency order — core, tokens, then react/vue/react-native/cli, then
   mcp — e.g. `pnpm --filter @steadyblocks/core publish` per package, or
   `pnpm publish -r` once the order and access are confirmed.
5. **Provenance decision:** `publishConfig.provenance` is not set. Enabling
   npm provenance requires publishing from a supported CI with OIDC; decide
   local publish vs CI publish before the first release, since provenance
   cannot be added to already-published versions.
6. After publishing: verify each package page (README, licence, repository
   link), install one adapter + tokens into a scratch project, and only
   then announce. Update the pre-release wording in the root README,
   package READMEs and docs site in the same change.
