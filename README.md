# Wrapcraft

Agent-ready, framework-agnostic UI components. Comfort-first tokens, accessible by contract, installed correctly by AI coding agents.

```tsx
import { Button } from "@wrapcraft/react";
```

## Packages

| Package | Purpose |
| --- | --- |
| `@wrapcraft/core` | Framework-neutral specs: states, ARIA, keyboard, agent rules |
| `@wrapcraft/tokens` | Theme token combinations (CSS variables, Tailwind, JSON) |
| `@wrapcraft/react` | React adapter |
| `@wrapcraft/vue` | Vue 3 adapter |
| `@wrapcraft/cli` | `npx wrapcraft add/init/migrate` |
| `@wrapcraft/mcp` | MCP server for AI coding agents |

Status: pre-release scaffold. Nothing is published to npm yet.

## Button + themes (implemented)

`Button` ships in React and Vue from the package root, driven by 12 comfort palettes × light/dark semantic tokens:

```tsx
import { Button } from "@wrapcraft/react";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/button.css";
```

Set `data-wc-palette` / `data-wc-mode` on `<html>` to theme. See `docs/components/button.md`.
