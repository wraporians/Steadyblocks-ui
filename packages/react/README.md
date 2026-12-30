# @steadyblocks/react

React adapter: all 66 Steadyblocks components as native elements driven by the core specs.

Part of [Steadyblocks](https://steadyblocks.dev) — 66 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

```console
pnpm add @steadyblocks/react@0.2.0 @steadyblocks/tokens@0.2.0
```

Peer dependencies: `react ^18.0.0 || ^19.0.0`.
Runtime dependencies: `@steadyblocks/core`, `@steadyblocks/tokens`.

## Usage

Import from the package root. Import `tokens.css` once in your app entry,
plus one CSS file per component group you use (`button.css`, `input.css`,
`form.css`, … — `steadyblocks add` prints the exact list).

```tsx
import { Button, Input } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
import "@steadyblocks/tokens/input.css";

export function SignInForm() {
  return (
    <form>
      <Input label="Email" type="email" name="email" autoComplete="email" required />
      <Button type="submit">Sign in</Button>
    </form>
  );
}
```

## What is in here

66 of 66 components, grouped as in the registry: core (Button, Input,
Dialog, Card), display, form, disclosure, layout, overlay, advanced form,
data, navigation, agent/chat, feedback, advanced inputs, and final
(Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar).
Per-component subpaths (`@steadyblocks/react/button`) exist for
tree-shaking; the package root is the documented import.

## Theming

Set `data-sb-palette` (`level` default, `harbour`, `graphite`, `kiln`;
12 deprecated/alias palettes still resolve) and `data-sb-mode`
(`light`/`dark`) on `<html>`, plus the comfort axes `data-sb-density`,
`data-sb-motion`, `data-sb-text-size`. See `docs/theming.md` in the repo.

## Accessibility

Native elements first (`<button>`, `<input>`, `<dialog>`, `<select>`);
visible labels always, description/error wired with `aria-describedby` +
`aria-invalid`; visible focus ring that returns to the opener when an
overlay closes; status never by colour alone. Palette/mode pairs are
test-enforced at WCAG AA in `@steadyblocks/tokens`.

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
