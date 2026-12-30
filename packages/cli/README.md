# @steadyblocks/cli

The `steadyblocks` CLI: detects your framework and prints exact install/import/CSS steps. It never installs or edits source.

Part of [Steadyblocks](https://steadyblocks.dev) — 66 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

No install needed; run it with your package manager's
executor:

```console
npx @steadyblocks/cli@0.2.0 init --palette harbour --mode dark
npx @steadyblocks/cli@0.2.0 add button input dialog
npx @steadyblocks/cli@0.2.0 list
```

Peer dependencies: none. Runtime dependencies: none (the registry is
embedded at build time).

## Usage

`init` reads your `package.json`, detects framework and package manager,
writes `steadyblocks.json`, and prints the install, import, and CSS steps.
`add <component...>` prints the same steps for components you name and
records them in `steadyblocks.json`. `list [--json]` prints the registry.
You, or your agent, run the printed commands — the CLI itself runs no
installs and edits no source. Detection: `react-native`/`expo` wins over
`react`, `next` maps to React, `nuxt` to Vue. Svelte, Angular, and Solid
are detected but have no adapter yet, and `init` says so instead of
inventing imports.

## What is in here

Commands `init`, `add`, `list`. `steadyblocks migrate` is **not
implemented** and says so when called.

## Configuration

`steadyblocks.json` in your project root records palette, mode, comfort
axes, framework, and added components. See `docs/cli.md` in the repo.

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
