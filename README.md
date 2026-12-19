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
| `@wrapcraft/react-native` | React Native adapter (Pressable/TextInput/View, Appearance themes) |
| `@wrapcraft/cli` | `npx wrapcraft add/init/migrate` |
| `@wrapcraft/mcp` | MCP server for AI coding agents |

Status: pre-release scaffold. Nothing is published to npm yet.

## Components (implemented): Button, Input, Dialog, Card (React Native: Button, Input, Card)

`Button`, `Input`, `Dialog` and `Card` ship in React and Vue from the package root, driven by 12 comfort palettes × light/dark semantic tokens:

```tsx
import { Button, Input, Dialog, Card } from "@wrapcraft/react";
import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/button.css";
import "@wrapcraft/tokens/input.css";
import "@wrapcraft/tokens/dialog.css";
import "@wrapcraft/tokens/card.css";
```

Set `data-wc-palette` / `data-wc-mode` on `<html>` to theme. See `docs/components/` (button, input, dialog, card).

Storybook: `pnpm storybook:react` (6006) / `pnpm storybook:vue` (6007); `pnpm build-storybook` builds both static sites.

React Native: `import { WrapcraftProvider, Button, Input, Card } from "@wrapcraft/react-native"` — no CSS imports; `mode="system"` follows OS Appearance. See `docs/react-native.md`.
