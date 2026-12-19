# Architecture

One neutral core spec per component (tokens, states, ARIA, keyboard, agent rules; no framework imports) with thin adapters per framework. Registry + llms.txt + MCP expose the same contracts to AI coding agents. Migration from Tailwind/shadcn is phased and reversible: tokens first, then primitives, then blocks.

## Core tokens + Button

`@wrapcraft/tokens` owns 12 palettes × light/dark semantic tokens (CSS variables via `data-wc-palette`/`data-wc-mode`, plus a typed TS API) and component CSS (`button.css`). `@wrapcraft/core` owns the framework-neutral Button spec (variants, sizes, states, ARIA, keyboard, agent rules) and class-name contract. React and Vue adapters render a native `<button>` with those classes; no adapter hard-codes colours. Contrast is test-enforced at WCAG AA for every palette/mode.

## Input, Dialog, Card + Storybook

Input, Dialog and Card follow the Button pattern: framework-neutral spec in `@wrapcraft/core` (states, ARIA, keyboard, agent rules, class-name contract), component CSS in `@wrapcraft/tokens` (`input.css`, `dialog.css`, `card.css`), thin React/Vue adapters rendering native elements (`<input>`, `<dialog>` via `showModal`, semantic card parts). The dialog focus-trap step is a pure core function (`trapTabTarget`) shared by both adapters and unit-tested without a DOM.

Storybook is wired per adapter because a Storybook instance has one renderer: `apps/storybook-react` (port 6006) hosts `packages/react/stories/`, `apps/storybook-vue` (6007) hosts `packages/vue/stories/`; both load the token + component CSS and default to Comfort Sage light. `pnpm build-storybook` (turbo `build-storybook`) builds both static sites.

## React Native adapter

`@wrapcraft/react-native` reuses the same core specs and palettes with native mappings: tokens as plain JS values (`getNativeTokens`, `spacing`, `radius`, `fontSize` from `@wrapcraft/tokens`; no CSS variables/DOM), `WrapcraftProvider` resolving `mode="system"` through RN `useColorScheme`/Appearance, Button on `Pressable`, Input on `TextInput`, Card on `View`/`Text` parts, and RN accessibility props (`accessibilityRole/Label/State/Hint`) instead of ARIA. Pure style/a11y logic lives in `src/logic.ts` with no `react-native` imports so it unit-tests in plain Node; on-device/Expo rendering is preview-gated. Dialog (native `Modal`) is not in this adapter yet.
