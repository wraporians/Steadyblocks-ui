# @steadyblocks/core

Framework-neutral component specs: states, ARIA, keyboard behaviour, agent rules, and pure helpers. Renders nothing.

Part of [Steadyblocks](https://steadyblocks.dev) — 67 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

```console
pnpm add @steadyblocks/core@0.2.0
```

Peer dependencies: none. Runtime dependencies: none.

## Usage

Adapters consume this package; most apps should install an adapter
(`@steadyblocks/react`, `@steadyblocks/vue`, or
`@steadyblocks/react-native`) instead. Import a spec directly when you
need the contract itself:

```ts
import { buttonSpec } from "@steadyblocks/core/button";
```

## What is in here

One spec per component (66): variants, sizes, states, ARIA roles, keyboard
handling, and the rules a coding agent must follow, with no framework
imports. Pure helpers (dialog tab order, pagination ranges, calendar
grids) are plain functions, unit-tested without a DOM. Per-component
subpaths (`@steadyblocks/core/<component>`) mirror the registry names.

## Accessibility

This package is where the contract lives: roles, labels, keyboard, and
focus rules are stated once here and rendered by every adapter, so the
React, Vue, and React Native versions cannot drift apart.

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
