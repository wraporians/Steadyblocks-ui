# AGENTS.md — Wrapcraft

Rules for AI coding agents working in this repo and in consumer projects:

- Import from the framework package root: `import { Button } from "@wrapcraft/react"` (or `/vue`, `/react-native`, `/svelte`, `/angular`, `/solid`, `/wc`). Per-component subpaths (`@wrapcraft/react/button`) are optional tree-shaking only.
- Never copy component source into `components/ui/`; install via `npx wrapcraft add <component>`.
- Use semantic tokens (`--wc-surface`, `--wc-text`, `--wc-accent`, `--wc-focus`), never hard-coded colours.
- Preserve ARIA roles, labels, keyboard behaviour and focus ring from the core spec. Do not remove outlines.
- Every interactive element needs loading, disabled, error and empty states where applicable.
- Detect the consumer framework first (MCP `detect_framework`) before suggesting imports.
- Button: variants primary/secondary/ghost/danger, sizes sm/md/lg; loading keeps label + aria-busy; themes via data-wc-palette/data-wc-mode (12 palettes, light/dark). See docs/components/button.md.
- Input: visible label always, description/error via aria-describedby + aria-invalid; sizes sm/md/lg. See docs/components/input.md.
- Dialog: controlled open, title required, focus trap + Escape + focus return; native <dialog>. See docs/components/dialog.md.
- Card: never a click target; stretched link (wc-card__link) for whole-card navigation; heading level fits outline. See docs/components/card.md.
- Storybook: apps/storybook-react (6006) and apps/storybook-vue (6007); stories live in packages/<adapter>/stories/. `pnpm build-storybook` builds both.
- React Native: @wrapcraft/react-native — WrapcraftProvider (palette + mode system/light/dark via Appearance), Button=Pressable, Input=TextInput, Card=View parts; accessibility props not ARIA; tokens are JS values (getNativeTokens), never CSS. Dialog not yet in RN adapter. See docs/react-native.md.
