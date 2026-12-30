# Changelog

## Unreleased

- Site monorepo migration: steadyblocks.dev moves into this repo as `apps/site`, consuming the published `@steadyblocks/react@0.1.0`, `@steadyblocks/tokens@0.1.0` and `@steadyblocks/core@0.1.0` from npm (exact pins, root `.npmrc` `link-workspace-packages=false`) instead of copied token/CSS demos. Live examples for all 66 components are generated from the React stories (`apps/site/scripts/generate-examples.mjs`, lazy-loaded per page, Code tab shows story source); homepage bench and Button/Input/Dialog/Tabs examples use the real package components. `/registry.json` is hosted from the repo registry at build time, `/llms.txt` updated for the published release, and `/docs/versions` + `/docs/migration` document shared-semver versioning and the upgrade checklist. Cloudflare deploy config and rollback in `apps/site/README.md`; the old site repo archives only after the monorepo deploy is verified live.
- Docs: dropped pre-release/not-on-npm copy across README, package READMEs, docs, llms.txt, AGENTS.md and the apps/docs site now that 0.1.0 is published; install commands pin `@0.1.0`; MCP `upgrade_diff` wording updated (only one released version so far).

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

