# Theming

One contract for web and React Native: palette colours, status colours,
scales and comfort axes, all from `@steadyblocks/tokens`. Component CSS
consumes the comfort tokens — density, motion and text size change real
components, not just variables. `pnpm check:comfort-css` (also in the
pre-publish audit) fails on hard-coded radius/height/duration values in
component CSS.

## Palettes

Four curated palettes, each light and dark, each with its own neutrals:
`level` (default, logo blue), `harbour` (petrol, data-heavy
products), `graphite` (ink accent, blue focus ring), `kiln` (fired clay,
warm without yellow). The pre-rename names `comfort-sage`, `ocean-depth`,
`slate-mono` and `terracotta` are aliases of those four for one release.
Eight earlier palettes (`indigo-studio`, `violet-dusk`, `rosewood`,
`amber-sand`, `teal-lagoon`, `crimson-signal`, `citrus-pop`, `espresso`)
are deprecated. All 16 names still resolve everywhere — CSS selectors,
`getTokens`, CLI and MCP validation — so existing configs keep working;
do not pick deprecated names for new work. Removal is a future
major-version decision.

Token set per palette/mode: `surface`, `surface-raised`, `surface-sunken`,
`text`, `muted`, `border`, `border-strong`, `accent`, `accent-hover`,
`on-accent`, `focus`. `--sb-border` is decorative (hairlines, ~1.4:1) and
is never the only boundary of a control; `--sb-border-strong` is the
control boundary (≥3:1). Focus is its own token — in graphite it is blue
while the accent is ink.

```html
<html data-sb-palette="harbour" data-sb-mode="dark">
```

Contrast receipts are generated from the token source:
[contrast-receipts.md](contrast-receipts.md) (`pnpm tokens:receipts`,
`--check` in the audit). Every curated palette/mode clears WCAG AA for
text/muted/accent/on-accent pairs and 3:1 for focus/border-strong; muted
is at least 6.99:1 on surface (AA; level light is just under AAA).

## Bring your own palette

The four curated palettes are starting points, not a closed list.
`createPalette` merges your colours over a curated base (unset tokens
inherit), validates every hex value (`#rgb`/`#rrggbb`, invalid values
throw), and `validateTheme` returns the same 30 contrast receipts the
curated palettes are gated on — failures named by pair, never silently
accepted.

```ts
import { createPalette, validateTheme, exportThemeCss } from "@steadyblocks/tokens";

const acme = createPalette({
  name: "Acme",
  base: "harbour",
  light: { accent: "#7c3aed", accentHover: "#6d28d9", focus: "#7c3aed" },
  dark: { accent: "#a78bfa", onAccent: "#1e1b4b" },
  status: { light: { info: "#7c3aed" } }, // status pairs are yours too
});
validateTheme(acme).failures; // [] before you ship, or named pairs to fix
exportThemeCss(acme); // paste after tokens.css; set data-sb-palette="acme"
```

Exports: `exportThemeCss` (both modes, `data-sb-palette="<id>"`
selectors), `exportThemeJson` (W3C DTCG shape for Figma variables /
Tokens Studio), `exportReactNativeTheme` (plain token objects). On
React Native, pass the palette object itself:
`<SteadyblocksProvider palette={acme}>`, plus optional
`tokenOverrides` for last-mile tweaks in both modes. `resolveTheme`
resolves curated names and custom palettes alike. The
[themes page](https://steadyblocks.dev/themes) builder edits tokens
live against real components and exports all three formats. Scales,
radius and type remain fixed presets (CSS-variable overridable on web).

### Import your Tailwind theme

Already have a Tailwind config? `importTailwindTheme(source)` maps it
onto semantic tokens — v3 `theme.extend.colors` and v4 `@theme`
`--color-*` variables, parsed textually (config code is never
evaluated). Semantic names win (`background`, `foreground`, `primary`,
`ring`, `destructive`…), brand/primary scale steps drive accent/hover,
neutral scales drive surfaces/text/borders. It returns the palette,
what mapped where, unmapped colours, and the AA validation receipts —
failures named with exact pairs to fix. `fontFamily`/`borderRadius`/
`spacing` are reported, not applied (fixed presets). Same flow in the
[themes builder](https://steadyblocks.dev/themes) (paste, preview,
copy the exported CSS) and the CLI:
`npx @steadyblocks/cli theme import tailwind.config.ts --out steadyblocks-theme.css`
(exit 1 when receipts fail).

## Status colours

`danger`/`onDanger`, `success`/`onSuccess`, `warning`/`onWarning` and
`info`/`onInfo` are part of `ThemeTokens` on web and native alike
(mode-scoped by default; custom palettes may override them per mode): `--sb-danger`, `--sb-on-danger`,
`--sb-success`, `--sb-on-success`, `--sb-warning`, `--sb-on-warning`,
`--sb-info`, `--sb-on-info`. Alert/Toast/Marker info variants use `info`,
not the palette accent. `getNativeTokens` and `dangerTokens` remain
as deprecated aliases of `getTokens`/`statusTokens`.

## Scales as CSS variables

`tokens.css` defines on `:root`: `--sb-space-*` (4px scale ×
`--sb-density-scale`; legacy `--sb-spacing-*` alias it),
`--sb-radius-{small,control,surface,full}` (4/8/12/999px — checkbox/kbd,
buttons/inputs, cards/menus/dialogs, switch/avatar; legacy
`--sb-radius-{sm,md,lg}` alias small/control/surface),
`--sb-text-{display,h1,h2,h3,title,body,small,caption,code}` (type scale ×
`--sb-font-scale`; legacy `--sb-font-size-*` too),
`--sb-motion-{fast,base,slow,spin}` + `--sb-ease-{out,in-out}`
(120/200/320ms; spin is the looping-indicator period, slower under reduced
motion), and `--sb-elevation-{overlay,modal}` (flat by default; shadow
means "floats above"). `scalesToCssVariables()` returns the same map for
inline styles; JS exports are `space`, `radius`, `typeScale`, `elevation`
(plus legacy `spacing`/`fontSize`).

## Comfort axes

Independent of palette and mode, set on the same root element:

| Attribute | Values | Variables |
| --- | --- | --- |
| `data-sb-density` | `compact` / `comfortable` (default) / `spacious` | `--sb-control-height` 36/44/52px (+`-sm`/`-lg`), `--sb-control-padding-inline` 12/16/20px, `--sb-gap` 8/12/16px, `--sb-density-scale` .875/1/1.25 |
| `data-sb-motion` | `full` (default) / `reduced` / `none` | `--sb-motion-fast/base/slow` 120/200/320, 0/80/120, 0/0/0ms; `--sb-motion-spin` 800/1600/1600ms |
| `data-sb-text-size` | `standard` (default) / `large` / `larger` | `--sb-font-scale` 1/1.125/1.25, `--sb-base-font-size` |

Anchored panels (Popover/Tooltip/HoverCard, DropdownMenu, Select,
ContextMenu, Menubar, NavigationMenu; Sheet/Drawer from their anchored
side) enter origin-aware: one shared `sb-overlay-in` keyframe (fade +
scale .98→1, independent `scale`/`translate` properties so align-center
centring is never overwritten) with `transform-origin` on the
trigger-facing edge/corner for the placement, at `--sb-motion-fast`
(menus/select) or `--sb-motion-base`/`slow` (popover/sheet). It is
CSS-only — React and Vue get it from the same stylesheet, focus lands
immediately and is never moved or delayed by it, and
`data-sb-motion="none"`/`"reduced"` plus `prefers-reduced-motion` make
it instant. React Native keeps native Modal presentation.

Component CSS consumes these: control min-heights and inline padding,
menu/table/calendar targets, gaps and padding (space scale × density),
every component font size (type scale × font scale), and every
transition/animation duration. Progress bars animate `transform: scaleX`,
never `width`.

Compact density is for dense desktop surfaces; keep touch targets at
comfortable (44px) or spacious. `prefers-reduced-motion: reduce` zeroes
the motion variables regardless of the attribute (spinner period slows
instead). In JS, `getComfortTokens({ density, motion, textSize })` returns
the same values as numbers (React Native), and `comfortAttributes()` /
`comfortToCssVariables()` map them back to attributes/variables. On React
Native, `SteadyblocksProvider` takes `density`/`motion`/`textSize` props
mirroring the data attributes; Button/Input metrics scale with them and
hitSlop keeps touch targets at ≥44dp in compact density. MessageScroller
smooth-scrolls only under full motion with no OS reduced-motion preference
(React/Vue read the nearest `data-sb-motion` ancestor + `matchMedia`; React
Native reads provider `comfort.motion` + `AccessibilityInfo`, exposed as
`useReduceMotion()`), and the React Native Skeleton pulse is static under
reduced/none motion or OS reduce-motion.
