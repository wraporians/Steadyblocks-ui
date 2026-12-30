# @steadyblocks/mcp

MCP server (stdio, read-only) exposing the Steadyblocks registry, specs, tokens, and install plans to AI coding agents.

Part of [Steadyblocks](https://steadyblocks.dev) — 67 components for React,
Vue 3, and React Native from one framework-neutral spec per component.
Full docs: https://steadyblocks.dev · Agent index: https://steadyblocks.dev/llms.txt

> Status: `0.2.0` published on npm with provenance attestations. APIs can
> change before `1.0.0`.

## Install

Add it to your MCP client config:

```json
{
  "mcpServers": {
    "steadyblocks": {
      "command": "npx",
      "args": ["-y", "@steadyblocks/mcp@0.2.0"]
    }
  }
}
```

Working in the repo instead? Point your client at the built server:
`"command": "node", "args": ["/path/to/steadyblocks/packages/mcp/dist/index.js"]`
after `pnpm build`. The bin name is `steadyblocks-mcp`.

Peer dependencies: none. Runtime dependencies: `@steadyblocks/cli`,
`@steadyblocks/core`, `@steadyblocks/tokens`. Node standard library only —
no MCP SDK.

## What is in here

| Tool | What it does |
| --- | --- |
| `detect_framework` | Framework + package manager from `package.json`; call before suggesting any import |
| `list_components` | Components with variants/sizes/states and per-framework availability |
| `get_component` | Core spec, plus exact import/CSS/install lines for a framework |
| `get_tokens` | Real token values for a palette/mode, scales, comfort axes |
| `install_component` | Ordered install plan, `executes: false` — never runs installs or edits files |
| `check_accessibility` | Static snippet/config check against the spec rules |
| `migration_plan` | **Not implemented.** Structured `not_yet_implemented` result |
| `upgrade_diff` | **Not implemented.** `0.1.0` and `0.2.0` are released; the diff is not built yet |

The server is read-only: no tool writes files, installs packages, or
reaches the network.

## Accessibility

`check_accessibility` catches a missing label, a placeholder used as one,
a removed focus outline, and similar spec violations in a snippet. It is
a static check, not a DOM audit, and does not replace keyboard testing or
screen-reader checks on a device.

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
