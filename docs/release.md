# Release gate and versioning

Steadyblocks is pre-release: registry and every package are at `0.1.0`,
nothing is published to npm, and no git tag exists. Publishing, pushing a
tag, and announcing a release are Suraj's explicit steps — no script here
does them.

There is no changesets setup in this repo. All packages share one version
(`registry/registry.json` plus `packages/*/package.json`), so a release
bumps that single version everywhere together. Do not invent a second
versioning system alongside this one.

## Pre-publish audit (multi-phase gate)

```console
$ pnpm audit:prepublish                 # all nine phases
$ pnpm audit:prepublish -- --phase parity
$ pnpm audit:prepublish -- --json
$ pnpm audit:prepublish -- --waive lint-real          # explicit, printed waiver (example)
```

`scripts/audit-prepublish.mjs` (Node standard library only) audits **every
registry component** and reports each phase as PASS / FAIL / WARN / SKIP
with reasons. It exits non-zero on any unwaived FAIL. A waiver is explicit
and visible in the report — never silent.

| # | Phase | What it checks | Gate command / honest limit |
| --- | --- | --- | --- |
| 1 | TypeScript | `strict: true`, no `any`/`@ts-ignore` sweep, typecheck scripts exist | Run `pnpm typecheck` (packages + Storybooks + docs); the audit does not execute it |
| 2 | Security | Secret patterns, XSS sinks (`dangerouslySetInnerHTML`/`innerHTML`/`v-html`/`eval`), install lifecycle scripts, lockfile present, workspace-only runtime deps | `pnpm audit` needs network/pnpm and is SKIP offline — never invent a result. `publishConfig.access: "public"` is set on every package; provenance is not (needs CI OIDC) — decide before first publish |
| 3 | Quality (Sonar-style) | Real ESLint wired (flat config + typescript-eslint + react-hooks, no placeholder lint scripts), to-do markers, oversized files | Run `pnpm lint` (per package via Turbo) and `pnpm lint:root`; the audit checks the wiring statically and FAILs on placeholder/missing lint. SonarQube is an optional phase: no server/token in repo, not run, never claim a Sonar pass without a run |
| 4 | Accessibility | Per-component spec contract (states/ARIA/keyboard/agent rules), MCP `check_accessibility` rule, CLI install note, token contrast tests, comfort-CSS wiring gate (scripts/check-comfort-css.mjs), contrast receipts drift check (docs/contrast-receipts.md) | axe + keyboard + VoiceOver/TalkBack are manual/device gates (SKIP in the static audit): run Storybook with axe and on-device checks before publish |
| 5 | Bundle | `sideEffects` declarations, dist JS size budgets per package (scaled with the registry; core 200 KB, react 210 KB, vue 300 KB, react-native 250 KB at 66 of 66; scaled from the 60-component budgets after measuring ~187 KB / ~193 KB / ~278 KB / ~233 KB dist JS for the final-components batch, react raised 200 → 210 KB after measuring 202.1 KB with the a11y focus-return handling, `/*#__PURE__*/` annotations and safeHref wiring) | Run `pnpm build` first so sizes are measured, not guessed; budgets are total unminified dist JS, consumer bundles tree-shake via subpaths + `sideEffects: false` |
| 6 | API consistency | Export naming (kebab → PascalCase, `input-otp` → `InputOTP`), package-root exports, registry sizes/variants mirrored in core, controlled/uncontrolled documented, one shared version | — |
| 7 | Docs | Every component: `docs/components/<name>.md`, docs-site DETAILS + live demo, `llms.txt` entry, counts consistency (`66 of 66` in README/llms/AGENTS/docs site), no placeholder or to-do text | — |
| 8 | Tests | Per-component core/React/Vue test presence, React/Vue stories, React Native story, coverage wiring (c8 devDependency, `test:coverage` script, `.c8rc.json` with `all` + `check-coverage` + positive thresholds) | Coverage is c8 over built `dist` JS + docs/scripts `.mjs` (tests import `dist`, so source coverage would mislead), `all: true` so unloaded files count uncovered, generated CLI registry excluded. Ratchet thresholds from measured baseline 74.38% lines/statements, 76.20% branches, 63.58% functions: 74/74/75/63, only moving up. The audit checks wiring statically; run `pnpm test:coverage` for the actual gate, and keep it as a CI step after `pnpm build` in `.github/workflows/ci.yml` (added manually — the automation integration cannot write workflow files). React Native component files are mostly uncovered in plain Node (logic layer only) — inside the numbers, not excluded |
| 9 | Cross-framework parity | Registry/spec/adapter parity (React/Vue/React Native root exports), styles exist and are exported, CLI registry generated file in sync | Svelte/Angular/Solid have no adapters yet: a documented not-yet WARN, not a silent gap. Registry is complete at 66 of 66 in React, Vue and React Native; the planned adapters remain the honest limit |

Publish packaging was dry-run verified on 2026-12-27 (per-package
`npm pack --dry-run`, `files` whitelist, README/LICENSE, repository and
`publishConfig`): see `docs/release-dry-run.md` for exact commands, tarball
results and the remaining manual publish steps. Publishing must use pnpm
(it rewrites `workspace:*` dependency ranges; plain `npm publish` does not),
after `pnpm build` — `dist` is gitignored, so an unbuilt pack is nearly
empty despite the `files` whitelist.

The full publish gate is the audit **plus** the commands it names:
`pnpm typecheck`, `pnpm test`, `pnpm test:scripts`, `pnpm test:coverage`, `pnpm build-storybook`,
`pnpm docs:build`, `pnpm lint`, `pnpm audit` (online), and
axe/keyboard/device checks. A green audit alone is not a publish pass
while WARN/SKIP items remain.

## Release script (dry-run first)

```console
$ pnpm release -- --bump minor            # dry-run (default): plan only, changes nothing
$ pnpm release -- --bump patch --dry-run  # explicit dry-run
$ pnpm release -- --bump major --execute  # real run: Suraj only
$ pnpm release -- --bump minor --execute --no-tag  # branch version-bump PR: no tag, no publish
```

`scripts/release.mjs` (Node standard library only):

- **Dry-run is the default and is safe.** It prints the exact plan: bump,
  old → new versions for every package and the registry, files that would
  change, the tag name (`v<version>`), git state, and the changelog draft.
  It writes nothing, commits nothing, tags nothing.
- A real run (`--execute`, explicit `--bump major|minor|patch` required)
  first requires the pre-publish audit to pass (waivers must be passed
  through explicitly with `--waive <check-id>` and are recorded in the
  release commit message), a clean git tree, the `main` branch, and a free
  tag. It then bumps versions, prepends `CHANGELOG.md`, writes
  `docs/releases/<version>.md` (from the registry count and commits since
  the last tag), commits those files, and creates an annotated local tag
  `v<version>`.
- `--no-tag` executes the version bump on a branch for a stacked PR: it
  still requires the audit, a clean tree and a non-empty Unreleased, but
  creates no tag and does not require `main`. Tagging after merge and
  publishing stay manual.
- It **never publishes to npm and never pushes**. After a real run, Suraj
  reviews the commit/tag, pushes, and publishes manually (including the
  npm provenance/access decision from phase 2).

Version math is plain semver on the shared version: major resets
minor/patch, minor resets patch, patch increments patch. Non-semver
versions and version mismatches between registry and packages are refused.

## SonarQube (optional phase)

No SonarQube/SonarCloud project, server, or token exists in this repo, and
the audit reports it as SKIP. To adopt it later: create the project, add
`sonar-project.properties` (sources `packages/*/src`, tests
`packages/*/test`, exclusions for `dist`/`node_modules`), run the scanner
in CI with the token as a CI secret, and only then treat its quality gate
as part of this release gate. Until a scan actually runs, do not claim
Sonar results anywhere.

## CI workflow (manual apply — integration cannot write workflows)

Replace `.github/workflows/ci.yml` with exactly this (adds permissions,
lint:root, test:scripts, test:coverage, audit:prepublish, docs and
Storybook builds to the existing lint/typecheck/test/build):

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm lint:root
      - run: pnpm typecheck
      - run: pnpm test
      - run: pnpm test:scripts
      - run: pnpm build
      - run: pnpm test:coverage
      - run: pnpm audit:prepublish
      - run: pnpm docs:build
      - run: pnpm build-storybook
```
