# @steadyblocks/react-native

React Native adapter: all 66 Steadyblocks components (Dialog included, via native Modal) driven by the core specs.

Part of [Steadyblocks](https://steadyblocks.dev) — 66 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

```console
pnpm add @steadyblocks/react-native@0.2.0
```

Peer dependencies: `react ^18.0.0 || ^19.0.0`, `react-native >=0.73.0`.
Runtime dependencies: `@steadyblocks/core`, `@steadyblocks/tokens`
(tokens arrive as JavaScript values through the provider; no CSS).

## Usage

Wrap the app root in the provider once; `mode="system"` follows the OS
appearance setting.

```tsx
import { SteadyblocksProvider, Button, Input } from "@steadyblocks/react-native";

export default function App() {
  return (
    <SteadyblocksProvider palette="harbour" mode="system" comfort={{ density: "comfortable" }}>
      <Input label="Email" keyboardType="email-address" autoComplete="email" required />
      <Button onPress={() => {}}>Sign in</Button>
    </SteadyblocksProvider>
  );
}
```

## What is in here

66 of 66 components, `Dialog` included (native `Modal`,
`accessibilityViewIsModal`, controlled `open`/`onClose`/`title`).
Components also work without a provider: `level` palette following the OS
colour scheme. `useSteadyblocksTheme()` returns
`{ palette, mode, tokens, comfort }`.

## Theming

`SteadyblocksProvider` takes `palette` (`level` default, `harbour`,
`graphite`, `kiln`; 12 deprecated/alias palettes still resolve), `mode`
(`"system"` default, `"light"`, `"dark"`), and comfort axes via
`comfort={{ density, motion, textSize }}` or the individual
`density`/`motion`/`textSize` props (individual props win). See
`docs/react-native.md` in the repo.

## Accessibility

Touch targets are at least 44dp (small sizes use `hitSlop`);
`accessibilityRole`/`Label`/`State` mirror the web contract; status is
words, not colour alone. On-device rendering checks are still owed before
this is called done — the logic layer is unit-tested in Node.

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
