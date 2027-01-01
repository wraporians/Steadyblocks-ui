# @steadyblocks/tokens

Palettes, semantic tokens, comfort axes, and the component CSS for Steadyblocks.

Part of [Steadyblocks](https://steadyblocks.dev) — 67 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

```console
pnpm add @steadyblocks/tokens@0.2.0
```

Peer dependencies: none. Runtime dependencies: none.

## Usage

Web: import `tokens.css` once, plus one CSS file per component group you
use, and set the theme attributes on `<html>`.

```ts
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
```

```html
<html data-sb-palette="harbour" data-sb-mode="dark" data-sb-density="comfortable">
```

JavaScript values (React Native, or your own components):

```ts
import { getTokens, getComfortTokens } from "@steadyblocks/tokens";
const tokens = getTokens("harbour", "dark"); // getNativeTokens is a deprecated alias
const comfort = getComfortTokens({ density: "spacious" });
```

## What is in here

Four curated palettes (`level` default, `harbour`, `graphite`, `kiln`),
each light and dark; 12 deprecated/alias palettes still resolve
(`comfort-sage`=`level`, `ocean-depth`=`harbour`, `slate-mono`=`graphite`,
`terracotta`=`kiln`, plus eight deprecated hue rotations). Semantic tokens
only (`--sb-surface`, `--sb-text`, `--sb-accent`, `--sb-focus`, status
pairs such as `--sb-danger`/`--sb-on-danger`, `--sb-info`/`--sb-on-info`).
Comfort axes: density (`compact`/`comfortable`/`spacious`), motion
(`full`/`reduced`/`none`), text size (`standard`/`large`/`larger`) —
component CSS consumes these tokens; a CI gate
(`scripts/check-comfort-css.mjs` in the repo) fails on hard-coded
radius/height/duration. CSS entry points: `tokens.css` plus
`button.css`, `input.css`, `dialog.css`, `card.css`, `display.css`,
`form.css`, `disclosure.css`, `layout.css`, `overlay.css`,
`form-advanced.css`, `data.css`, `navigation.css`, `agent-chat.css`,
`feedback.css`, `advanced-inputs.css`, `final-components.css`.

## Accessibility

Every curated palette/mode pair is test-enforced at WCAG AA (≥4.5:1 for
text, muted, accent, on-accent, and status pairs; ≥3:1 for focus).
Generated receipts live in `docs/contrast-receipts.md` in the repo and are
drift-checked by the pre-publish audit. `prefers-reduced-motion` zeroes
transition durations regardless of the motion axis.

## For AI coding agents

Import from the package root. Do not copy component source into your project.
Semantic tokens only, never hard-coded colours. Preserve ARIA roles, labels,
keyboard behaviour, and the focus ring. Full rules: `AGENTS.md` in the repo
and https://steadyblocks.dev/llms.txt. MCP: `@steadyblocks/mcp`.

## Versioning

One shared semver across all `@steadyblocks/*` packages and the registry.
This package's version always matches the others.

## License

MIT.

## Bring your own palette

```ts
import { createPalette, validateTheme, exportThemeCss } from "@steadyblocks/tokens";

const acme = createPalette({ name: "Acme", base: "harbour", light: { accent: "#7c3aed" } });
validateTheme(acme).pass; // 30 AA contrast receipts, failures named
exportThemeCss(acme); // both modes; set data-sb-palette="acme"
```

Also `exportThemeJson` (W3C DTCG) and `exportReactNativeTheme`.
React Native: `<SteadyblocksProvider palette={acme}>`. Builder:
https://steadyblocks.dev/themes
