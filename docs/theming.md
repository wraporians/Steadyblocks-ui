# Theming

One contract for web and React Native: palette colours, status colours,
scales and comfort axes, all from `@wrapcraft/tokens`.

## Palettes

Four curated palettes, each light and dark: `comfort-sage` (default),
`ocean-depth`, `slate-mono`, `terracotta`. Eight earlier palettes
(`indigo-studio`, `violet-dusk`, `rosewood`, `amber-sand`, `teal-lagoon`,
`crimson-signal`, `citrus-pop`, `espresso`) are deprecated hue rotations of
the same formula. They still resolve everywhere — CSS selectors, `getTokens`,
CLI and MCP validation — so existing configs keep working; do not pick them
for new work. Removal is a future major-version decision.

```html
<html data-wc-palette="ocean-depth" data-wc-mode="dark">
```

Every palette/mode passes WCAG AA (≥4.5:1) for text, muted, accent,
on-accent and status pairs, focus ≥3:1 — enforced by `packages/tokens/test`.

## Status colours

`danger`/`onDanger`, `success`/`onSuccess`, `warning`/`onWarning` are part of
`ThemeTokens` on web and native alike (mode-scoped, not palette-scoped):
`--wc-danger`, `--wc-on-danger`, `--wc-success`, `--wc-on-success`,
`--wc-warning`, `--wc-on-warning`. `getNativeTokens` and `dangerTokens` remain
as deprecated aliases of `getTokens`/`statusTokens`.

## Scales as CSS variables

`tokens.css` defines `--wc-spacing-{xs,sm,md,lg,xl,xxl}`,
`--wc-radius-{sm,md,lg,full}` and `--wc-font-size-{sm,md,lg,title}` on
`:root`, mirroring the JS `spacing`/`radius`/`fontSize` exports.
`scalesToCssVariables()` returns the same map for inline styles.

## Comfort axes

Independent of palette and mode, set on the same root element:

| Attribute | Values | Variables |
| --- | --- | --- |
| `data-wc-density` | `compact` / `comfortable` (default) / `spacious` | `--wc-control-height` 36/44/52px, `--wc-control-padding-inline`, `--wc-gap` |
| `data-wc-motion` | `full` (default) / `reduced` / `none` | `--wc-motion-duration`, `--wc-motion-duration-fast` |
| `data-wc-text-size` | `standard` (default) / `large` / `larger` | `--wc-font-scale` 1/1.125/1.25, `--wc-base-font-size` |

Compact density is for dense desktop surfaces; keep touch targets at
comfortable (44px) or spacious. `prefers-reduced-motion: reduce` zeroes the
motion variables at `:root` regardless of the attribute. In JS,
`getComfortTokens({ density, motion, textSize })` returns the same values as
numbers (React Native), and `comfortAttributes()` / `comfortToCssVariables()`
map them back to attributes/variables.
