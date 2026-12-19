# Architecture

One neutral core spec per component (tokens, states, ARIA, keyboard, agent rules; no framework imports) with thin adapters per framework. Registry + llms.txt + MCP expose the same contracts to AI coding agents. Migration from Tailwind/shadcn is phased and reversible: tokens first, then primitives, then blocks.

## Core tokens + Button

`@wrapcraft/tokens` owns 12 palettes × light/dark semantic tokens (CSS variables via `data-wc-palette`/`data-wc-mode`, plus a typed TS API) and component CSS (`button.css`). `@wrapcraft/core` owns the framework-neutral Button spec (variants, sizes, states, ARIA, keyboard, agent rules) and class-name contract. React and Vue adapters render a native `<button>` with those classes; no adapter hard-codes colours. Contrast is test-enforced at WCAG AA for every palette/mode.
