# AGENTS.md — Wrapcraft

Rules for AI coding agents working in this repo and in consumer projects:

- Import from the framework package root: `import { Button } from "@wrapcraft/react"` (or `/vue`, `/svelte`, `/angular`, `/solid`, `/wc`). Per-component subpaths (`@wrapcraft/react/button`) are optional tree-shaking only.
- Never copy component source into `components/ui/`; install via `npx wrapcraft add <component>`.
- Use semantic tokens (`--wc-surface`, `--wc-text`, `--wc-accent`, `--wc-focus`), never hard-coded colours.
- Preserve ARIA roles, labels, keyboard behaviour and focus ring from the core spec. Do not remove outlines.
- Every interactive element needs loading, disabled, error and empty states where applicable.
- Detect the consumer framework first (MCP `detect_framework`) before suggesting imports.
- Button: variants primary/secondary/ghost/danger, sizes sm/md/lg; loading keeps label + aria-busy; themes via data-wc-palette/data-wc-mode (12 palettes, light/dark). See docs/components/button.md.
