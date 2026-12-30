# Architecture

One neutral core spec per component (tokens, states, ARIA, keyboard, agent rules; no framework imports) with thin adapters per framework. Registry + llms.txt + MCP expose the same contracts to AI coding agents. Migration from Tailwind/shadcn is phased and reversible: tokens first, then primitives, then blocks.

## Core tokens + Button

`@steadyblocks/tokens` owns the theme contract: 4 curated palettes (Level/Harbour/Graphite/Kiln) × light/dark (12 deprecated/alias palettes still resolve), status colours incl. info in `ThemeTokens` for web and native, space/radius/type/elevation scales as CSS variables, and comfort axes (density/motion/text size via `data-sb-density`/`data-sb-motion`/`data-sb-text-size`) consumed by component CSS and gated by scripts/check-comfort-css.mjs (see docs/theming.md, docs/contrast-receipts.md) and component CSS (`button.css`). `@steadyblocks/core` owns the framework-neutral Button spec (variants, sizes, states, ARIA, keyboard, agent rules) and class-name contract. React and Vue adapters render a native `<button>` with those classes; no adapter hard-codes colours. Contrast is test-enforced at WCAG AA for every palette/mode.

## Input, Dialog, Card + Storybook

Input, Dialog and Card follow the Button pattern: framework-neutral spec in `@steadyblocks/core` (states, ARIA, keyboard, agent rules, class-name contract), component CSS in `@steadyblocks/tokens` (`input.css`, `dialog.css`, `card.css`), thin React/Vue adapters rendering native elements (`<input>`, `<dialog>` via `showModal`, semantic card parts). The dialog focus-trap step is a pure core function (`trapTabTarget`) shared by both adapters and unit-tested without a DOM.

Storybook is wired per adapter because a Storybook instance has one renderer: `apps/storybook-react` (port 6006) hosts `packages/react/stories/`, `apps/storybook-vue` (6007) hosts `packages/vue/stories/`; both load the token + component CSS and default to Level light. `pnpm build-storybook` (turbo `build-storybook`) builds both static sites.

## React Native adapter

`@steadyblocks/react-native` reuses the same core specs and palettes with native mappings: tokens as plain JS values (`getNativeTokens`, `spacing`, `radius`, `fontSize` from `@steadyblocks/tokens`; no CSS variables/DOM), `SteadyblocksProvider` resolving `mode="system"` through RN `useColorScheme`/Appearance, Button on `Pressable`, Input on `TextInput`, Card on `View`/`Text` parts, display primitives on `View`/`Text`/`Image`/`ActivityIndicator`, and RN accessibility props (`accessibilityRole/Label/State/Hint`) instead of ARIA. Pure style/a11y logic lives in `src/logic.ts` with no `react-native` imports so it unit-tests in plain Node; on-device/Expo rendering is preview-gated. Dialog is a native `Modal` (`accessibilityViewIsModal`) with the same controlled API as web, and `SteadyblocksProvider` carries the comfort axes (`density`/`motion`/`textSize`) as JS token values.

## Display primitives

Badge, Avatar, Separator, Skeleton, Spinner and Progress follow the same pattern: neutral core specs (states, ARIA/accessibility contract, agent rules, class names, plus pure helpers `avatarInitials` and `progressPercent`), shared web CSS in `@steadyblocks/tokens/display.css`, and thin React/Vue/React Native adapters. Status colours are semantic tokens (`--sb-danger/success/warning` + on-* pairs, AA-tested; native equivalents in `getNativeTokens`). Display components are never interactive: badge status reads in text, skeletons stay hidden from assistive tech, spinner/progress carry explicit labels.

## Form primitives

Label, Textarea, Checkbox, Switch and Radio Group follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, `radio-group.ts` for the group + item), shared web CSS in `@steadyblocks/tokens/form.css` (field label/description/error rules mirror `input.css` so the file works standalone), and thin React/Vue/React Native adapters. Web adapters render native elements (`<label>`, `<textarea>`, `<input type="checkbox">`, checkbox with `role="switch"`, `<fieldset>`/`<legend>` + radios sharing one name) so Space toggling and arrow-key radio navigation come from the platform; indeterminate sets the DOM property plus `aria-checked="mixed"`. React Native maps Checkbox/RadioGroupItem to `Pressable` with `accessibilityRole="checkbox"`/`"radio"` and `accessibilityState`, Switch to the platform `Switch` with token colours, Textarea to multiline `TextInput`, and Label to `Text` (the control still needs `accessibilityLabel` — RN has no label element). Pure colour/metric/state logic lives in the RN adapter's `src/logic.ts` and unit-tests in plain Node; on-device VoiceOver/TalkBack checks are preview-gated. Registry names are kebab-case (`radio-group`); CLI/MCP `exportName` maps them to PascalCase (`RadioGroup`) for package-root import lines.

## Disclosure primitives

Alert, Accordion, Collapsible, Tabs and Toggle follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, plus pure helpers `alertRole`/`alertIcon`, `nextAccordionValue` and `nextTabValue` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/disclosure.css`, and thin React/Vue/React Native adapters. Web triggers/tabs/toggle are native `<button>`s: Accordion/Collapsible wire `aria-expanded`/`aria-controls` to a `role="region"` panel labelled by the trigger (accordion triggers sit in a heading), Tabs implement tablist/tab/tabpanel with roving tabindex, orientation-aware arrow/Home/End navigation and automatic/manual activation, Toggle carries `aria-pressed`, and Alert picks its live-region role by variant (warning/danger `alert`, info/success `status`) with meaning in title/description text, never colour alone. Controlled and uncontrolled forms exist for Accordion (`value`/`defaultValue`, single/multiple), Collapsible (`open`/`defaultOpen`), Tabs (`value`/`defaultValue`) and Toggle (`pressed`/`defaultPressed`); Vue uses `v-model` (`v-model:open` for Collapsible). React Native maps triggers/tabs/toggle to `Pressable` with `accessibilityState` expanded/selected, Alert to a live-region `View`, and renders only expanded/selected content; pure colour/metric/state logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

Empty, Item, Marker, Direction and Toast follow the same pattern: neutral core specs (plus pure helpers `emptyHeadingTag`, `itemKind`, `markerIcon`, `resolveDirection`/`directionSide` and `toastRole`/`sanitizeToastDuration`/`enqueueToast`/`toastQueueState` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/feedback.css` (logical properties throughout, so rtl flips without extra rules), and thin React/Vue/React Native adapters. Registry count was 55 of 66 after that batch (target since raised to 67 for Icon). Empty is a polite `role="status"` region with a real heading and a recovery action; Item is list semantics with static/link/button rows and a selected text cue; Marker is inline state text, never a colour-only dot; Direction is a `dir` provider + `useDirection` hook/composable (React Native: context + Yoga direction reflecting `I18nManager.isRTL`, never calling `forceRTL`); Toast is a queued live-region stack — provider-owned state, `maxToasts` visible cap with FIFO promotion, pause-on-hover/focus timers, labelled dismiss. React Native maps item rows and empty/toast actions to ≥44dp Pressables and toast anchoring through the current direction; pure colour/metric/anchor logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

Calendar, Carousel, Combobox, Command and Resizable follow the same pattern: neutral core specs (plus pure helpers `calendarMonthGrid`/`calendarKeyboardTarget`/`isCalendarDateDisabled`, `carouselIndex`/`carouselSlideLabel`/`sanitizeCarouselAutoPlay`, `filterComboboxOptions`/`comboboxNextIndex`, `filterCommandItems`/`commandGroups` and `resizableSizes`/`resizePanels`/`resizableKeyboardDelta` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/advanced-inputs.css`, and thin React/Vue/React Native adapters. Registry count reached 60 of 66 with that batch. Calendar is a `role="grid"` month picker over ISO dates with roving tabindex; Carousel is data-driven slides with hidden inactive slides and roving dot controls; Combobox is a filterable combobox/listbox with `aria-activedescendant`; Command is a modal palette (native `<dialog>` on web, Modal on RN) over the same listbox model; Resizable is percent-sized panels with focusable separator handles (`aria-valuenow`, keyboard + drag). React Native maps days/dots/options/commands to ≥44dp Pressables, the palette to a Modal, and handles to adjustable Pressables with increment/decrement actions; pure metric/colour logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

Chart, CodeBlock, DataTable, DatePicker, Questionnaire and Sidebar completed the original registry at 66 of 66, following the same pattern: neutral core specs (plus pure helpers `chartMaxValue`/`chartBarPercent`/`chartSummaryText`, `codeBlockLanguageLabel`/`codeBlockLines`, `sortDataTableRows`/`filterDataTableRows`/`dataTablePageRows`/`toggleDataTableSelection`, `datePickerError`/`datePickerValueText`, `questionnaireProgress`/`questionnaireQuestionError`/`toggleQuestionnaireOption` and `sidebarItems`/`sidebarCurrentItem` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/final-components.css`, and thin React/Vue/React Native adapters. Chart is a labelled `figure` whose aria-hidden bars are decoration beside an always-rendered data table and highest/lowest summary; CodeBlock is `pre`/`code` with a language header and announced copy button (no highlighting dependency); DataTable is a native table with `aria-sort` headers, checkbox selection, optional filter/pagination and client-side sorting; DatePicker keeps the native date input primary with a Calendar toggle panel; Questionnaire is one `fieldset`/`legend` per step with progress text + progressbar; Sidebar is a collapsible `nav` landmark with one `aria-current="page"` item. React Native maps bars/rows/options/nav items to Views and ≥44dp Pressables, code copy to an app-owned `onCopy`, and the date field to a `yyyy-mm-dd` TextInput plus Calendar Pressables; pure metric/colour logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.


Icon (67th component) is 200 original stroke definitions in core
(`packages/core/src/icon.ts`, segment geometry on a 24 grid, pure helpers
`parseIconPath`/`resolveIconSegments`/`transformIconSegments` shared by
every adapter), shared web CSS in `@steadyblocks/tokens/icon.css`, and thin
React/Vue/React Native adapters (SVG lines on web, rotated segment Views on
React Native — no SVG dependency). Each adapter splits a registry-free base
renderer from the dynamic `Icon` name lookup, so individual exports
(`HomeIcon`, generated by `scripts/generate-icons.mjs`) tree-shake the other
199; `scripts/check-icon-bundle.mjs` guards that with a real esbuild bundle.
Sidebar items accept `icon` (name or imported definition); expanded shows
icon + label, the collapsed rail icon only, full accessible names stay.
Searchable catalogues live in Storybook, the docs site and the public site
preview (Icon ships in the next release; the site still pins 0.2.0).

## Layout primitives

Aspect Ratio, Breadcrumb, Button Group, Kbd and Typography follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, plus pure helpers `aspectRatioValue`/`aspectRatioStyleValue`/`aspectRatioPaddingPercent`, `collapseBreadcrumbItems` and `typographyElement`/`isTypographyHeading` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/layout.css`, and thin React/Vue/React Native adapters. Web semantics come from native elements: AspectRatio is a plain ratio box whose child fills it and keeps its own accessible name; Breadcrumb is a labelled `nav` landmark with an ordered list, `aria-current="page"` text for the current page and `aria-hidden` separators (parts or an `items` trail with `maxItems` collapsing); ButtonGroup is `role="group"` with a label and attached borders/radius, children keeping their own semantics and natural Tab order; Kbd is the semantic `<kbd>` element, never interactive; Typography variants pick the element (`h1`–`h4`/`p`/`small`/`code`) with `as` decoupling heading level from visual size so levels never skip for styling. React Native maps AspectRatio to a ratio `View`, Breadcrumb links to ≥44dp `Pressable`s with `accessibilityRole="link"` (current page is selected-state text, separators hidden from assistive tech), ButtonGroup to a labelled toolbar `View` that squares inner corners, Kbd to a key-cap `View`/`Text`, and Typography to `Text` with `accessibilityRole="header"` for heading variants; pure metric/radius/role logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

## Overlay primitives

Popover, Tooltip, Hover Card, Sheet and Drawer follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, plus pure helpers `overlayDelay`/`isOverlayDismissKey` and shared side/align types from `popover.ts`, unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/overlay.css`, and thin React/Vue/React Native adapters. Popover is a non-modal anchored `role="dialog"` panel (trigger `aria-haspopup`/`aria-expanded`/`aria-controls`, Escape/outside-pointer close, focus returns, never trapped); Tooltip is `role="tooltip"` plain text on hover/focus with delays, wired by `aria-describedby`, never interactive; HoverCard is a hover/focus preview (700/300ms delays) whose link/button trigger works without the card. Sheet and Drawer are modal: native `<dialog>` with `showModal` on web (title required, `aria-modal`, focus trap via the core `trapTabTarget`, Escape/backdrop close, focus return) anchored to a side (sheet default right, drawer default bottom), and the drawer handle is a visual affordance only — no drag/swipe-to-dismiss in this release. Controlled and uncontrolled forms exist for all five (`open`/`defaultOpen`; Vue `v-model:open`). React Native has no hover or DOM focus trap, so triggers are ≥44dp `Pressable`s with `accessibilityState` expanded and content renders in a native `Modal` (backdrop press and Android back close; Tooltip/HoverCard open on press, honestly); pure alignment/radius/metric logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

## Advanced form primitives

Field, Input Group, Input OTP, Native Select and Slider follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, plus pure helpers `fieldIds`, `sanitiseInputOTP`/`inputOTPSegments`/`inputOTPComplete`, `nativeSelectOptionIssues`/`nativeSelectPlaceholderOption` and `sliderRange`/`clampSliderValue`/`sliderPercent`/`sliderStepValue` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/form-advanced.css`, and thin React/Vue/React Native adapters. Field is compositional chrome: it clones its single control child (or hands render-prop/slot props) wiring id, `aria-describedby`, `aria-invalid`, `required` and `disabled` from label/description/error, adding no role or tab stop of its own. InputGroup is a `role="group"` labelled by the visible label around one native input; addons are `aria-hidden` unless `prefixLabel`/`suffixLabel` wires their meaning into `aria-describedby`. InputOTP is deliberately one native input (`autocomplete="one-time-code"`, numeric keyboard, paste/autofill fill all) over `aria-hidden` segment boxes — never one input per digit, never focus-trapping. NativeSelect is a real `<select>` on web (placeholder empty option, disabled options, platform picker/type-ahead); React Native has no select element, so it maps to a combobox trigger opening a Modal radio option list. Slider is native `input[type="range"]` on web with `aria-valuetext` from `unit`/`valueText`; React Native maps it to an `adjustable` Pressable with `accessibilityValue`, increment/decrement actions and tap-on-track. Controlled and uncontrolled forms exist where state applies (`value`/`defaultValue`; Vue `v-model`, InputOTP `@complete`). Pure metric/state logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

## Data/navigation primitives

Dropdown Menu, Select, Table, Pagination and Scroll Area follow the same pattern: neutral core specs in `@steadyblocks/core` (one file per component, plus pure helpers `dropdownMenuNextIndex`/`dropdownMenuTypeaheadIndex`, `selectOptionIssues`/`selectNextIndex`/`selectTriggerText`, `tableAriaSort`/`tableNextSortDirection`, `paginationRange`/`clampPaginationPage` and `scrollAreaOverflow` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/data.css`, and thin React/Vue/React Native adapters. DropdownMenu is an action menu (`menu`/`menuitem`, arrows/Home/End/type-ahead skipping disabled, Escape returns focus, destructive items named in text); Select is a custom listbox (combobox + `aria-activedescendant`, grouped options, Enter commits and Escape cancels) for when NativeSelect's platform picker is not enough; Table keeps native table semantics with a caption, `scope="col"` headers and `aria-sort` on the sorted column, scrolling horizontally inside its wrapper; Pagination is a labelled nav built from the core `paginationRange` helper with one `aria-current="page"` and ends that disable instead of disappearing; ScrollArea is a labelled, focusable native scroll region that never hijacks wheel or focus. Controlled and uncontrolled forms exist where state applies (`open`/`defaultOpen`, `value`/`defaultValue`; Vue `v-model:open`/`v-model`, `@select`/`@page-change`/`@sort-change`). React Native maps DropdownMenu/Select to Modal panels, Table to row/cell Views in a horizontal ScrollView, Pagination to ≥44dp Pressables and ScrollArea to a labelled ScrollView; pure metric/state logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

Alert Dialog, Context Menu, Menubar, Navigation Menu and Toggle Group follow the same pattern: neutral core specs (plus pure helpers `alertDialogIssues`, `contextMenuNextIndex`/`contextMenuTypeaheadIndex` reusing the menu model, `menubarNextIndex`, `navigationMenuNextIndex` and `toggleGroupNextValue`/`toggleGroupNextIndex`), shared web CSS in `@steadyblocks/tokens/navigation.css`, and thin React/Vue/React Native adapters. AlertDialog is a modal that must be answered (native `<dialog>`/`showModal` web, native `Modal` on React Native), title and description required, confirm wording explicit, cancel focused first, backdrop never dismisses. ContextMenu opens from a labelled region by right-click/long-press/Shift+F10; Menubar is `menubar`/`menu` roles with roving tabindex and arrow navigation between menus; NavigationMenu is a labelled `nav` of real links with disclosure panels (never menuitems); ToggleGroup is a labelled `aria-pressed` group, single or multiple, with roving tabindex on web and `accessibilityState` selected on React Native. On-device VoiceOver/TalkBack checks are preview-gated.

## Agent/chat primitives

Attachment, Bubble, Message, Message Scroller and Trace follow the same pattern: neutral core specs (plus pure helpers `formatFileSize`/`attachmentMetaText`/`attachmentStatusLabel`, `bubbleAlignForVariant`, `messageStatusLabel`/`messageAccessibleLabel`, `messageScrollerIsAtBottom` and `traceSummary`/`formatTraceDuration` shared by every adapter and unit-tested without a DOM), shared web CSS in `@steadyblocks/tokens/agent-chat.css`, and thin React/Vue/React Native adapters. Registry count was 50 of 66 after that batch. Attachment is a file chip whose type/size/status metadata is text and whose remove button names the file; Bubble is the visual surface (variant alignment, grouped corners) inside Message, the `article` that carries author/time/status semantics; MessageScroller is a `role="log"` polite live region that auto-scrolls only while at the bottom and offers a labelled scroll-to-latest button from history; Trace renders agent steps from data with a polite summary and expandable detail. Controlled/uncontrolled expansion exists for Trace (`expandedIds`/`defaultExpandedIds`; Vue `v-model:expanded-ids`); attachment removal and message status are consumer state. React Native maps remove/latest/trace toggles to ≥44dp Pressables, the scroller to a polite-live-region ScrollView with the same at-bottom rule, and bubbles to Views with grouped radii; pure colour/radius/metric logic lives in the RN adapter's `src/logic.ts`. On-device VoiceOver/TalkBack checks are preview-gated.

## Lint

ESLint is real: one flat config (`eslint.config.mjs` at the repo root, `@eslint/js` + `typescript-eslint` recommended, `eslint-plugin-react-hooks` for the React/React Native adapters, `globals` for browser+Node) with generated/built output ignored. Every workspace package's `lint` script runs ESLint over its own sources against that config, `pnpm lint` fans out via Turbo, and `pnpm lint:root` covers root scripts/config. The pre-publish audit's quality phase fails if any package regresses to placeholder lint or the config/dependencies disappear. Two scoped exceptions, both documented in the config: the docs-site template file keeps its escaped example strings (`no-useless-escape` off there only), and CLI/MCP/docs/scripts may print to stdout (`no-console` off there only).

## CLI + MCP

`@steadyblocks/cli` is the shared engine: pure logic in `src/lib.ts`
(framework/package-manager detection, registry lookups, init/install plans,
`steadyblocks.json` config) with a thin bin shell (`init`/`add`/`list`) that
only writes the config file and prints exact steps — it never installs
packages or edits consumer source. Registry data stays single-source:
`registry/registry.json` is embedded into the CLI at build time by
`scripts/sync-registry.mjs` (generated file committed, test-asserted
identical), so a published CLI carries the registry it was built from.
Detection treats `react-native`/`expo` as React Native before React, maps
meta-frameworks (`next`→React, `nuxt`→Vue), and detects
svelte/angular/solid while reporting their adapters as not implemented.

`@steadyblocks/mcp` wraps that engine for coding agents: pure tool functions in
`src/tools.ts` (`detect_framework`, `list_components`, `get_component`,
`get_tokens`, `install_component`, `check_accessibility`, plus honest
`not_yet_implemented` `migration_plan`/`upgrade_diff`) behind a minimal
stdio JSON-RPC server (Node stdlib only, no MCP SDK). Specs come from
`@steadyblocks/core` and token values from `@steadyblocks/tokens`, so CLI, MCP,
registry and llms.txt all describe the same contracts. The server is
read-only; install plans carry `executes: false`. See docs/cli.md and
docs/mcp.md.

## Docs site

`apps/docs` (`@steadyblocks/docs`) replaces the placeholder with a real
client/user-facing documentation website, generated by a zero-dependency
static site generator (Node standard library only — no new packages, no
lockfile change). `src/site.mjs` renders home, getting started, theming,
components index + one page per component, React Native, accessibility and
agents/MCP pages to `apps/docs/dist/`; `pnpm docs:build` builds,
`pnpm docs:dev` builds and serves on :4321 via a stdlib HTTP server.
Component/availability/variant/state data and the palettes (curated + deprecated) come from
`registry/registry.json` (single source, same as CLI/MCP), and live demos use
the real token/component CSS copied from `packages/tokens/src/` at build time,
so the site cannot drift from the packages. Per-component prose (accessibility
contract, agent rules, examples) mirrors `docs/components/*.md` and the core
specs. Pages are semantic HTML with skip link, landmarks and visible focus,
fully readable without JavaScript; `site.js` only enhances (palette/mode
switcher re-theming demos via `data-sb-palette`/`data-sb-mode`, native Dialog/overlay
demos). `llms.txt` and `registry.json` are copied verbatim into `dist/` as the
machine-readable entry points. Tests (`apps/docs/test/`, run by turbo `test`)
assert pages emitted, registry components present with honest availability
(all 67 in React/Vue/React Native), no placeholder text, and internal links resolving to
emitted files. The site is client/user-facing only and keeps release
honesty: 0.2.0 published on npm, CLI prints steps, `migrate`/`migration_plan`/
`upgrade_diff` not implemented.

## Release gate

`scripts/audit-prepublish.mjs` is the zero-dependency pre-publish audit:
nine phases (TypeScript strict/no-any sweep, security secret/XSS/install-script
scan, Sonar-style quality with real-ESLint wiring required (placeholder lint is a FAIL), accessibility
spec/MCP-rule/CLI-note/contrast checks, bundle sideEffects + size budgets,
API naming/controlled-uncontrolled/version consistency, docs/llms/counts,
test/story presence, and cross-framework registry/spec/adapter parity for
every component). Each check is PASS/FAIL/WARN/SKIP with a reason; unwaived
FAILs exit non-zero, waivers are explicit (`--waive <id>`) and printed.
Static limits are honest: typecheck/tests/Storybook/docs builds, online
`pnpm audit`, axe/device checks and SonarQube are named gate
commands or SKIP/WARN, never claimed as run. Coverage is c8 over built
`dist` JS + docs/scripts `.mjs` (`pnpm test:coverage`, `.c8rc.json`
ratchet thresholds, `all: true`); the audit checks that wiring statically
and CI runs the gate after build (`.github/workflows/ci.yml`). `scripts/release.mjs` bumps the
one shared semver version (registry + all packages; no changesets in this
repo), dry-run by default, and a real run requires the audit to pass on a
clean `main` before committing and creating a local annotated tag — it
never publishes or pushes. See docs/release.md.
