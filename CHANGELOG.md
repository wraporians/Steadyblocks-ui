# Changelog

## Unreleased

- Logo swap: R3 course S mark (adopted 2026-12-30) replaces the SB monogram — site header `Logo`, `favicon.svg` and `logo.svg` (og:image) carry the blocky-S courses with Level-blue middle course/bubble slot/datum, cyan on dark, colours fixed by mode and never recoloured per palette; brand SVG set (mark primary/reversed/mono/currentcolor, lockups, OG template) lands in `assets/brand/` with usage notes. Site checks guard the SB geometry staying retired. GitHub org avatar and PNG favicon/OG renders are manual follow-ups (connector pushes UTF-8 only; wordmark PNGs need an IBM Plex render).
- Docs version sweep: root `README.md`/`llms.txt`, package READMEs, `docs/cli.md`, `docs/mcp.md`, `apps/docs/README.md` and the `docs/release.md` status line now name `0.2.0` as current on npm with `@0.2.0` install pins (they still said 0.1.0 after the release); MCP `upgrade_diff` wording updated — two versions are released, the diff is still not built. Historical 0.1.0 bootstrap steps in `docs/release.md` stay as history.
- Site pin bump: steadyblocks.dev now consumes the published `@steadyblocks/react@0.2.0`, `@steadyblocks/tokens@0.2.0` and `@steadyblocks/core@0.2.0` exact pins; the `UNRELEASED_STORIES` Skeleton `Handoff` strip and the collapsed-Sidebar CSS bridge are removed (both behaviours ship in 0.2.0), site copy/llms.txt/versions/migration now name 0.2.0 as current on npm, and site checks guard the bridges staying removed.
- Release audit gate (landed in v0.2.0): the first v0.2.0 tag publish failed on `pnpm audit` (moderate `minimatch`, dev-only transitive; nothing published). Fixed by overriding `minimatch@11` to `^11.0.25`, regenerating the lockfile, and making `pnpm audit` impossible to skip in release preparation (CI, `scripts/release.mjs --execute` before any version write, `pnpm release:gate`). Re-tagged on the fixed main; v0.2.0 then published to npm with provenance (all seven packages, verified by scratch install).

## v0.2.0 — 2026-12-30

- Registry: 66 of 66 components implemented (React, Vue and React Native).
- Published to npm on 2026-12-30 (all seven packages, provenance attestations; verified by scratch install).

### Changes
- Code review agent tuning: triaged the first dogfood warnings (5 on the v0.2.0 release PR, all false positives) — `perf/sync-io` no longer flags test or `scripts/` files, and `react/effect-no-cleanup` no longer flags tests, interface declarations, object-property implementations, or subscriptions whose cleanup is added in the same diff. Real leaks and production sync IO still flag, covered both ways in the engine self-tests; the release PR diff now reviews clean.

- Code review agent dogfood (advisory): vendored diff-only review prototype at `.github/actions/code-review` with `.github/workflows/code-review.yml` running it on pull requests at `fail-on: none` — it posts one updated summary comment and never blocks merge or counts as a required check. Fourteen deterministic rules over changed lines (removed tests/guards/accessibility attributes, HTML sinks, possible hardcoded secrets with values withheld, missing alt, clickable divs, await-in-loop, sync IO, heavy imports, index keys, missing effect cleanup); optional BYOK AI explanations stay off unless `REVIEW_AI_API_KEY` is set, fork PRs always run deterministic-only, and the vendored path is ignore-listed so the agent does not flag its own rule definitions. Promotion to a blocking gate waits on measured false-positive rate; see `.github/actions/code-review/README.md`.

- Sidebar fix: collapsed web rail no longer renders empty boxes — React/Vue items show the label initial (`sidebarItemInitial` in core, parity with React Native), footer hides visually when collapsed, full accessible names unchanged. Site/docs examples open expanded with groups, labels and the current item; example generation now fails if a chosen story opens collapsed/empty/closed or renders empty data (all 66 chosen stories audited; Skeleton `CardLoading` is intentional populated loading content, overlay triggers stay visible). Until the site pin bumps past 0.1.0, `apps/site` carries a scoped CSS bridge so the published package's collapsed rail shows the first letter instead of blank items.

- Site deploy fix (root config): Cloudflare Workers Builds runs from the repo root, so `npx wrangler preview` never saw `apps/site/wrangler.toml` and preview builds still failed after the previews block landed there. Added root `wrangler.toml` (`previews = { }`, assets `./apps/site/dist`, SPA `not_found_handling`, same name/compatibility_date) and `wrangler@^4.177.0` as a root devDependency so `npx wrangler` at root resolves the pinned binary; site checks now guard root/site config parity and both wrangler ranges, deploy docs corrected to repo-root builds.

- Site deploy fix: Cloudflare branch preview builds (`npx wrangler preview`) failed before deploying — `apps/site/wrangler.toml` now carries the required top-level `previews = { }` block (empty; no vars/bindings/secrets, assets stay top-level) and `wrangler@^4.177.0` is an `apps/site` devDependency (Worker Previews need ≥ 4.135.0, and the build does not use a global install). Site checks guard both.
- Site fix: component pages no longer keep the previous component's live example after SPA navigation (Slider/Input OTP showed the InputGroup "Price" preview and code). `LiveExample` state is slug-tagged, loaded in an effect keyed by slug with cancellation, and keyed per slug so preview/Code tab reset; example generation now fails on duplicate CODE bodies or a story that renders none of its `@steadyblocks/react` imports, and site checks guard the all-66 slug/loader/CODE mapping. Raw `**` markdown removed from the Input OTP description.
- Site monorepo migration: steadyblocks.dev moves into this repo as `apps/site`, consuming the published `@steadyblocks/react@0.1.0`, `@steadyblocks/tokens@0.1.0` and `@steadyblocks/core@0.1.0` from npm (exact pins, root `.npmrc` `link-workspace-packages=false`) instead of copied token/CSS demos. Live examples for all 66 components are generated from the React stories (`apps/site/scripts/generate-examples.mjs`, lazy-loaded per page, Code tab shows story source); homepage bench and Button/Input/Dialog/Tabs examples use the real package components. `/registry.json` is hosted from the repo registry at build time, `/llms.txt` updated for the published release, and `/docs/versions` + `/docs/migration` document shared-semver versioning and the upgrade checklist. Cloudflare deploy config and rollback in `apps/site/README.md`; the old site repo archives only after the monorepo deploy is verified live.
- Docs: dropped pre-release/not-on-npm copy across README, package READMEs, docs, llms.txt, AGENTS.md and the apps/docs site now that 0.1.0 is published; install commands pin `@0.1.0`; MCP `upgrade_diff` wording updated (only one released version so far).
- Origin-aware menu/popover enter motion (web, CSS-only): Popover/Tooltip/HoverCard, DropdownMenu, Select, ContextMenu, Menubar and NavigationMenu panels now fade + scale .98→1 from the trigger-facing edge/corner for their placement (shared `sb-overlay-in` keyframe, independent `scale`/`translate` so align-center stays centred; Sheet/Drawer scale from their anchored side). Durations reuse `--sb-motion-fast/base/slow`; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` are instant, focus lands immediately and is never moved or delayed, forced colours unchanged. React/Vue share the stylesheet; React Native keeps native Modal presentation. Core agent rules, component docs and theming docs updated.
- Skeleton handoff: new `SkeletonRegion` in React, Vue and React Native wraps async content with `aria-busy`, one `role="status"` loading announcement, a 300ms minimum-display floor (`minDisplayMs`), reserved geometry (`minHeight` + fallback/content sharing one grid cell on web) and an opacity-only crossfade on `--sb-motion-base`; instant swap under `prefers-reduced-motion` / `data-sb-motion="none"` (RN: comfort motion axis + OS reduce-motion). Core spec/agent rules, registry states, docs, llms.txt and stories updated. Registry stays 66 of 66 — this completes the existing Skeleton component, it is not a new one.
- Motion gaps: MessageScroller smooth-scroll now honours the motion axis and OS reduced-motion in React, Vue and React Native (shared core `messageScrollerShouldSmoothScroll`; Vue previously always smoothed, React ignored the axis); React Native Skeleton pulse follows provider motion and is static under reduced/none or OS reduce-motion (`useReduceMotion()` hook exported); interactive classes in advanced-inputs/agent-chat/data/layout/navigation/feedback CSS now transition on `--sb-motion-fast` instead of snapping (reduced-motion rules already covered them).

### Commits since last tag

- chore(release): include site app in version bump, add 0.2.0 migration notes
- fix(motion): scroll guards honour axis+OS, RN skeleton/scroll motion, CSS transitions
- feat(motion): origin-aware menu and popover enter motion
- Merge pull request #43 from wraporians/feat/skeleton-handoff
- Merge pull request #49 from wraporians/fix/sidebar-example-expanded-v2
- fix(sidebar): open example expanded and show initials in collapsed rail
- Merge pull request #47 from wraporians/fix/root-wrangler-previews
- fix(site): add root wrangler config for Cloudflare previews
- Merge pull request #46 from wraporians/fix/site-example-navigation
- fix(site): enable Cloudflare Worker Previews for branch builds
- fix(site): reset live example per component slug
- feat(skeleton): handoff region with aria-busy and CLS-free crossfade
- docs(site): document Cloudflare redeploy trigger
- Merge pull request #42 from wraporians/feat/monorepo-site-v2
- feat(site): monorepo site on published 0.1.0 packages, live examples for all 66
- Merge pull request #39 from wraporians/muse/post-release-copy
- docs: drop pre-release copy, real 0.1.0 install commands

## v0.1.0 — 2026-12-29

- Registry: 66 of 66 components implemented (React, Vue and React Native).
- Published to npm on 2026-12-29 by the maintainer (all seven packages, provenance attestations).

### Changes

- Security (dev-only): pnpm overrides pin `test-exclude@8.0.0`'s transitive `glob` to `^14.0.6` and `minimatch` to `^11.0.8`, clearing the three moderate `pnpm audit` advisories (GHSA-g3hv-75wg-m249, GHSA-qxr8-q827-836c, GHSA-c859-jr93-m5j4) that blocked the v0.1.0 release workflow. The vulnerable chain was `c8 > test-exclude` coverage tooling only; no published package dependency changed. Overrides stay until `test-exclude` ships patched ranges itself.

- Level palette synced to the logo blue used on steadyblocks.dev (light surface `#f2f7fc`, accent `#1668c4`; dark surface `#0e1626`, accent `#2db4f2`), replacing the spruce green. The `comfort-sage` alias resolves to the same values. Contrast receipts regenerated; muted is now at least 6.99:1 on surface across curated palettes (AA, just under AAA in level light).

- Version 0.1.0 prepared (bump only, no tag, nothing published); release script `--no-tag` branch mode added and Unreleased consumption fixed when it is the last section.

- Release-1 blockers: CLI command is `npx @steadyblocks/cli` everywhere (was wrong `npx steadyblocks`); every React/Vue anchor now routes href through core `safeHref` and target=_blank through `safeTargetRel`; MCP/llms/docs framework claims corrected (React/Vue/React Native shipped, Svelte/Angular/Solid detected only); release script consumes the Unreleased section, bumps apps + generated CLI registry, and refuses an empty Unreleased.

- README: root README rewritten (why one spec per component, install/usage per adapter, theming/comfort axes, accessibility contract and its limits, agent surfaces, architecture, status in one place) and per-package READMEs for all seven publishable packages refreshed from one template (install, peers, smallest runnable example, theming/configuration, accessibility, agent rules), so npm package pages carry the same contracts as the repo. Pre-release status line stayed until first publish.
- Renamed Wrapcraft to Steadyblocks (steadyblocks.dev owned): packages `@steadyblocks/*`, CSS vars `--sb-*`, `data-sb-*` attributes. Repo renamed to wraporians/Steadyblocks-ui (2026-12-29). npm `@steadyblocks` org claimed.

- Publish dry-run verification (no publish): every package now declares a `files` whitelist (tokens also packs `src/*.css`), `repository`/`homepage`/`bugs`/`keywords`, `publishConfig.access: "public"`, a per-package README and MIT `LICENSE`, `engines` on cli/mcp and a `prepublishOnly` build guard, so tarballs contain only `dist` (+ tokens CSS) instead of source/tests/stories. Exact commands, per-package tarball results and remaining manual publish steps: docs/release-dry-run.md.
- Dialog in React Native: native `Modal` (`accessibilityViewIsModal`) with the same controlled API as web (`open`/`onClose`/`title`/`description`/`footer`/sizes sm/md/lg/`closeLabel`), Android back + backdrop + close button + accessibility-escape close, accessibility focus to the title on open, ≥44dp close target, and provider comfort axes (`SteadyblocksProvider comfort={{ density, motion, textSize }}`, exposed as `useSteadyblocksTheme().comfort`) driving padding/gap, text size and the fade. Registry/CLI/MCP/docs-site availability synced — all 66 components are now in React, Vue and React Native; the audit's Dialog-not-in-RN warning is closed.
- Coverage tooling: `pnpm test:coverage` builds, then runs every `node:test` suite (packages, docs, root scripts) under c8 over the built `dist` JS plus docs/scripts `.mjs`, with `all: true` so unloaded files count as uncovered and the generated CLI registry excluded. Ratchet thresholds in `.c8rc.json` from the measured baseline (74.38% lines/statements, 76.20% branches, 63.58% functions): lines/statements 74, branches 75, functions 63. CI runs it after build (`.github/workflows/ci.yml`); the pre-publish audit now checks the coverage wiring instead of warning that none exists. React Native component files remain largely uncovered by plain-Node tests (only the pure logic layer is imported) — that gap is inside the numbers, not hidden by them.

- Comfort wiring + new palettes (audit 2026-12-27): component CSS now consumes density/motion/text-size/spacing/radius/control tokens (previously defined but unused; hard-coded .625rem/2.75rem/.15s removed, progress bars animate transform scaleX); palettes retuned to Level/Harbour/Graphite/Kiln with surface-sunken/border-strong/accent-hover/info tokens (comfort-sage/ocean-depth/slate-mono/terracotta kept as aliases, 8 earlier palettes deprecated); contrast receipts generated to docs/contrast-receipts.md; CI gate scripts/check-comfort-css.mjs wired into the pre-publish audit; React Native provider takes density/motion/textSize props. See docs/theming.md.
- First npm release. Registry is 66 of 66 components implemented — the full required set.
- Final components: Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar across React, Vue and React Native, with `final-components.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 60 → 66 of 66 (React/Vue; React Native all except Dialog). Chart always renders its data table; DatePicker keeps the native date input primary with a Calendar popover; Questionnaire is stepped fieldset/legend with progress; Sidebar is a collapsible nav landmark.
- Advanced inputs: Calendar, Carousel, Combobox, Command, Resizable across React, Vue and React Native, with `advanced-inputs.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 55 → 60 of 66. Calendar is a keyboard grid over ISO dates; Command is a modal palette (optional Cmd/Ctrl+K); Resizable handles are separators with aria-valuenow.
- Feedback primitives: Empty, Item, Marker, Direction, Toast across React, Vue and React Native, with `feedback.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 50 → 55 of 66. Toast is a queued live-region stack (pause on hover/focus); Direction never calls I18nManager.forceRTL on React Native.
- Agent/chat primitives: Attachment, Bubble, Message, MessageScroller, Trace across React, Vue and React Native, with `agent-chat.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 45 → 50 of 66. MessageScroller is a role=log live region with scroll-to-latest; Trace is data-driven with expandable step detail.
- Navigation primitives: AlertDialog, ContextMenu, Menubar, NavigationMenu, ToggleGroup across React, Vue and React Native, with `navigation.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 40 → 45 of 66. AlertDialog renders a native Modal on React Native (plain Dialog is still not in RN).
- Data/navigation primitives: DropdownMenu, Select, Table, Pagination, ScrollArea across React, Vue and React Native, with `data.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 35 → 40 of 66.
- Real ESLint wired (flat config, typescript-eslint, react-hooks) replacing the placeholder `echo ok` lint in every workspace package; the pre-publish audit now expects it.
- Advanced form primitives: Field, InputGroup, InputOTP, NativeSelect, Slider across React, Vue and React Native, with `form-advanced.css`, CLI/MCP notes and accessibility rules, docs and stories.
- Pre-publish audit gate (`pnpm audit:prepublish`, nine phases) and release script (`pnpm release -- --bump minor`, dry-run by default) added. See docs/release.md. No version has been tagged or published by these scripts.

### Commits since last tag

- (none recorded — first tag or no git history available at generation time)

