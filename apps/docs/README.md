# Steadyblocks Docs

The client/user-facing documentation website: home, getting started
(CLI + MCP), theming, components (index + one page per registry component with live
demos), React Native, accessibility, and agents/MCP.

Zero-dependency static site generator — Node standard library only, no new
packages. Component/availability/palette data comes from
`registry/registry.json` (single source, shared with the CLI and MCP server)
and live demos use the real token/component CSS copied from
`packages/tokens/src/` at build time, so the site cannot drift from the
packages. Per-component prose mirrors `docs/components/*.md` and the core
specs in `packages/core`.

```console
pnpm docs:build   # or: pnpm --filter @steadyblocks/docs build → apps/docs/dist/
pnpm docs:dev     # build + serve http://localhost:4321 (PORT overrides)
pnpm --filter @steadyblocks/docs test
```

Pages are semantic HTML (skip link, landmarks, visible focus) and fully
readable without JavaScript; `src/site.js` only enhances — the palette/mode
switcher re-themes every demo via `data-sb-palette`/`data-sb-mode`, and the
Dialog demo opens the real native `<dialog>`. `llms.txt` and `registry.json`
are copied verbatim into `dist/` as machine-readable entry points.

Honest pre-release status throughout: nothing is published to npm yet, the
CLI prints steps instead of installing, `steadyblocks migrate` /
`migration_plan` / `upgrade_diff` are not implemented. All 66 components
are in React, Vue and React Native. Client/user-facing only — no internal
development plan on this site.
