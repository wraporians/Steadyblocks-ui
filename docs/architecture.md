# Architecture

One neutral core spec per component (tokens, states, ARIA, keyboard, agent rules; no framework imports) with thin adapters per framework. Registry + llms.txt + MCP expose the same contracts to AI coding agents. Migration from Tailwind/shadcn is phased and reversible: tokens first, then primitives, then blocks.

## Core tokens + Button

`@wrapcraft/tokens` owns 12 palettes × light/dark semantic tokens (CSS variables via `data-wc-palette`/`data-wc-mode`, plus a typed TS API) and component CSS (`button.css`). `@wrapcraft/core` owns the framework-neutral Button spec (variants, sizes, states, ARIA, keyboard, agent rules) and class-name contract. React and Vue adapters render a native `<button>` with those classes; no adapter hard-codes colours. Contrast is test-enforced at WCAG AA for every palette/mode.

## Input, Dialog, Card + Storybook

Input, Dialog and Card follow the Button pattern: framework-neutral spec in `@wrapcraft/core` (states, ARIA, keyboard, agent rules, class-name contract), component CSS in `@wrapcraft/tokens` (`input.css`, `dialog.css`, `card.css`), thin React/Vue adapters rendering native elements (`<input>`, `<dialog>` via `showModal`, semantic card parts). The dialog focus-trap step is a pure core function (`trapTabTarget`) shared by both adapters and unit-tested without a DOM.

Storybook is wired per adapter because a Storybook instance has one renderer: `apps/storybook-react` (port 6006) hosts `packages/react/stories/`, `apps/storybook-vue` (6007) hosts `packages/vue/stories/`; both load the token + component CSS and default to Comfort Sage light. `pnpm build-storybook` (turbo `build-storybook`) builds both static sites.

## React Native adapter

`@wrapcraft/react-native` reuses the same core specs and palettes with native mappings: tokens as plain JS values (`getNativeTokens`, `spacing`, `radius`, `fontSize` from `@wrapcraft/tokens`; no CSS variables/DOM), `WrapcraftProvider` resolving `mode="system"` through RN `useColorScheme`/Appearance, Button on `Pressable`, Input on `TextInput`, Card on `View`/`Text` parts, and RN accessibility props (`accessibilityRole/Label/State/Hint`) instead of ARIA. Pure style/a11y logic lives in `src/logic.ts` with no `react-native` imports so it unit-tests in plain Node; on-device/Expo rendering is preview-gated. Dialog (native `Modal`) is not in this adapter yet.

## CLI + MCP

`@wrapcraft/cli` is the shared engine: pure logic in `src/lib.ts`
(framework/package-manager detection, registry lookups, init/install plans,
`wrapcraft.json` config) with a thin bin shell (`init`/`add`/`list`) that
only writes the config file and prints exact steps — it never installs
packages or edits consumer source. Registry data stays single-source:
`registry/registry.json` is embedded into the CLI at build time by
`scripts/sync-registry.mjs` (generated file committed, test-asserted
identical), so a published CLI carries the registry it was built from.
Detection treats `react-native`/`expo` as React Native before React, maps
meta-frameworks (`next`→React, `nuxt`→Vue), and detects
svelte/angular/solid while reporting their adapters as not implemented.

`@wrapcraft/mcp` wraps that engine for coding agents: pure tool functions in
`src/tools.ts` (`detect_framework`, `list_components`, `get_component`,
`get_tokens`, `install_component`, `check_accessibility`, plus honest
`not_yet_implemented` `migration_plan`/`upgrade_diff`) behind a minimal
stdio JSON-RPC server (Node stdlib only, no MCP SDK). Specs come from
`@wrapcraft/core` and token values from `@wrapcraft/tokens`, so CLI, MCP,
registry and llms.txt all describe the same contracts. The server is
read-only; install plans carry `executes: false`. See docs/cli.md and
docs/mcp.md.
