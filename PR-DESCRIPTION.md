# feat: disclosure primitives — Alert, Accordion, Collapsible, Tabs, Toggle (React, Vue, React Native)

## Summary

Adds the five disclosure primitives from the required component list — Alert,
Accordion, Collapsible, Tabs and Toggle (with their compound parts) —
following the established chain end to end: neutral core specs in
`@steadyblocks/core` (no framework imports, plus pure helpers `alertRole`/
`alertIcon`, `nextAccordionValue`, `nextTabValue`), shared web CSS in
`@steadyblocks/tokens/disclosure.css`, thin React/Vue/React Native adapters
exported from the package roots (`import { Tabs } from "@steadyblocks/react"`),
registry entries (20 components total), component docs, `llms.txt`,
README/AGENTS/architecture/RN/CLI/MCP docs, enhanced Storybook stories
(React + Vue per component, one RN disclosure story), and tests per package.
Docs updated in the same change. Zero new dependencies; lockfile unchanged.

Controlled and uncontrolled forms throughout: Accordion `value`/`defaultValue`
(single/multiple, `collapsible`), Collapsible `open`/`defaultOpen`, Tabs
`value`/`defaultValue`, Toggle `pressed`/`defaultPressed`; Vue uses `v-model`
(`v-model:open` for Collapsible). CLI/MCP gain disclosure install notes and
`check_accessibility` rules (alert title, accordion/collapsible trigger
labels, tabs list label + trigger/content pairs, toggle accessible name).

## Accessibility contract

- Alert: title + description in text with a variant icon — never colour
  alone. `warning`/`danger` render `role="alert"` (assertive),
  `info`/`success` `role="status"` (polite); RN mirrors with live regions.
- Accordion/Collapsible: native `<button>` trigger (`aria-expanded`,
  `aria-controls`; accordion triggers inside a heading, `headingLevel`
  configurable), panel `role="region"` `aria-labelledby` the trigger,
  `hidden` while collapsed. Enter/Space toggles; accordion ArrowUp/ArrowDown/
  Home/End move between triggers; disabled items are skipped/not toggleable.
- Tabs: `tablist`/`tab`/`tabpanel`, `aria-selected`, `aria-controls`/
  `aria-labelledby` pairing, roving tabindex, orientation-aware arrows
  (wrap, skip disabled) + Home/End, automatic or manual activation.
  Selected is weight + underline, never colour alone.
- Toggle: native `<button>` with `aria-pressed`; RN `Pressable` with
  `accessibilityState={{ selected, disabled }}`. Variants
  default/outline/ghost, sizes sm/md/lg, disabled not toggleable.
- Visible 2px `--sb-focus` ring on `:focus-visible`, forced-colours
  `Highlight`, transitions removed under `prefers-reduced-motion`, ≥44px web
  triggers/tabs / ≥44dp RN targets.
- Comfort tokens only; the only hex values are `--sb-*` var() fallbacks,
  matching the existing `display.css`/`form.css` pattern.

## Verification (local, this tree)

- Package builds (core, tokens, react, vue, react-native, cli, mcp) — pass.
- Typecheck (7 packages + storybook-react + storybook-vue + docs) — pass;
  stories typecheck through the adapter package tsconfigs.
- Package tests — 108 pass (core 17, tokens 7, react 25, vue 19,
  react-native 14, cli 15, mcp 11; +23 new disclosure tests).
- Storybook builds (React + Vue) — pass, including the five new story files
  in each; `disclosure.css` wired into both previews.
- CLI smoke: `steadyblocks add alert accordion collapsible tabs toggle` prints
  package-root imports + `disclosure.css` and records them; `steadyblocks list`
  shows all 20.
- Docs site build/test: pending the docs-identity change adding DETAILS/
  DEMOS entries and the `disclosure.css` link/copy in `apps/docs/src/site.mjs`
  (registry-driven pages for the five new components, counts 15 → 20).
  `apps/docs/test/site.test.mjs` assertions for the new demos/CSS are already
  in place for that change.
- Lint is still the placeholder `echo ok` in every package (pre-existing);
  CI status is not claimed.

## Preview gates (not verified locally)

- Storybook visual check (React 6006 / Vue 6007): alert variants, accordion/
  collapsible chevrons, tabs selected underline (horizontal + vertical),
  toggle pressed fill, focus rings, hover/disabled in light + dark across
  palettes.
- Docs site visual check of the five new demos in light/dark (after the
  site.mjs change above).
- React Native on-device (Expo): VoiceOver/TalkBack announcements for alert
  live regions, expanded/selected states, tab selection, ≥44dp targets,
  horizontal tab list scrolling.
- Real-browser keyboard pass: accordion arrows/Home/End, tabs arrows/Home/
  End with disabled tab + manual activation, Enter/Space on toggle.

Docs site identity (anti-slop): [W]rapcraft bracket wordmark, spec-sheet
ruled sections, mono labels/tags, flat demos with accent rule — matching
the space rebuild. Docs build: 27 pages including five new component
pages with live demos. Tests: 114 total across packages + docs.
