# CLI — `@steadyblocks/cli`

`steadyblocks` detects your framework, records your theme choices in
`steadyblocks.json`, and prints the exact install/import/setup steps for each
component. It never installs packages or edits your source for you — you (or
your coding agent) run the printed commands. That is deliberate: the same
plan logic powers the MCP `install_component` tool, so humans and agents get
identical instructions.

> Run it without installing: `npx @steadyblocks/cli@0.2.0 <command>`.
> Inside this repo, run the built bin instead:
> `node packages/cli/dist/index.js <command>` after `pnpm build`.

## Commands

### `steadyblocks theme import <file> [--name <name>] [--out <file>] [--json]`

Maps a Tailwind v3 config or v4 `@theme` CSS file onto Steadyblocks
semantic tokens (see docs/theming.md), prints mapped/unmapped colours
and the 30 AA contrast receipts, and writes the exported theme CSS
with `--out` (DTCG JSON with `--json --out`). Exit code 1 when any
receipt fails, with the exact pair and ratio to fix. For agents:
`--json` prints palette, mapping, notes, validation and CSS.

### `steadyblocks init [--palette <name>] [--mode <light|dark|system>] [--framework <react|vue|react-native>] [--force]`

Reads `package.json` in the current directory (or `--cwd <dir>`) and detects
the framework from dependencies. Detection order matters: `react-native` /
`expo` wins over `react` (every RN app also depends on React); `next` maps to
React, `nuxt` to Vue, `@sveltejs/kit` to Svelte. Svelte, Angular and Solid
are detected but their adapters are not implemented yet — init fails with a
clear message instead of inventing imports. The package manager is detected
from the lockfile (`pnpm-lock.yaml`, `yarn.lock`, `bun.lockb`,
`package-lock.json`, default npm).

Writes `steadyblocks.json` and prints setup steps. Refuses to overwrite an
existing config unless `--force` is passed (recorded components are kept).

```console
$ steadyblocks init --palette harbour --mode dark
Steadyblocks init — framework: react (detected from react, next)
Note: next is React-based.
Wrote steadyblocks.json: {"framework":"react","palette":"harbour","mode":"dark","components":[]}

Next steps:
  1. Install: pnpm add @steadyblocks/react @steadyblocks/tokens
  2. Import the token CSS once in your app entry: import "@steadyblocks/tokens/tokens.css"; (each component adds its own CSS via `steadyblocks add`).
  3. Set data-sb-palette="harbour" and data-sb-mode="dark" on <html>.
  4. Add components: steadyblocks add button   (available: button, input, dialog, card, badge, avatar, separator, skeleton, spinner, progress, label, textarea, checkbox, switch, radio-group, alert, accordion, collapsible, tabs, toggle, aspect-ratio, breadcrumb, button-group, kbd, typography, popover, tooltip, hover-card, sheet, drawer, field, input-group, input-otp, native-select, slider, dropdown-menu, select, table, pagination, scroll-area, alert-dialog, context-menu, menubar, navigation-menu, toggle-group, attachment, bubble, message, message-scroller, trace, empty, item, marker, direction, toast, calendar, carousel, combobox, command, resizable, chart, code-block, data-table, date-picker, questionnaire, sidebar)
  5. Config written to steadyblocks.json (framework, palette, mode, components).

<!-- Set palette/mode on <html> (or any subtree root): -->
<html data-sb-palette="harbour" data-sb-mode="dark">
```

Defaults: palette `level`; mode `light` on web, `system` on React
Native (follows OS Appearance via `SteadyblocksProvider`). `mode: "system"` on
web is rejected — set `data-sb-mode` from your own `prefers-color-scheme`
listener instead. Curated and deprecated palettes are listed in `registry/registry.json`
under `themes.curatedPalettes` / `themes.deprecatedPalettes` (all 16 still
accepted; see docs/theming.md).

For React Native, init prints the provider snippet instead of CSS/HTML
steps, and the install is just the adapter (`@steadyblocks/react-native` brings
tokens through the provider):

```tsx
import { SteadyblocksProvider } from "@steadyblocks/react-native";

// Wrap your app root once. mode="system" follows OS Appearance.
<SteadyblocksProvider palette="level" mode="system">
  {/* your app */}
</SteadyblocksProvider>
```

### `steadyblocks add <component...>`

Validates each component against the registry and the project's framework
(from `steadyblocks.json`, or detected from `package.json` if there is no config
yet — one is then created with defaults). Prints the exact install command,
package-root import line, and required CSS imports (web) or provider setup
(React Native), then records the components in `steadyblocks.json`. All names
are validated before anything is written, so a typo in a multi-add records
nothing. Adding an already-recorded component is a no-op that still prints
the import lines.

```console
$ steadyblocks add button
Button (react)
  Install:  pnpm add @steadyblocks/react @steadyblocks/tokens
  Import:   import { Button } from "@steadyblocks/react";
  CSS:      import "@steadyblocks/tokens/tokens.css";
  CSS:      import "@steadyblocks/tokens/button.css";
  Note:     Import from the package root; never copy component source into components/ui/.
  Note:     Style only through semantic tokens (--sb-surface, --sb-text, --sb-accent, --sb-focus); never hard-code colours.

Recorded in steadyblocks.json: button
```

All 67 components are available in React, Vue and React Native (Dialog
included — `steadyblocks add dialog` in a React Native project prints the
`@steadyblocks/react-native` import and provider setup, no CSS). Unavailable
combinations still fail clearly and write nothing — for example adding in a
Svelte project, whose adapter is detected but not implemented yet:

```console
$ steadyblocks add dialog
steadyblocks: error: Detected svelte, but @steadyblocks/svelte is not implemented yet. Adapters available today: react, vue, react-native. Planned: svelte, angular, solid.
```

(exit code 1; all user errors go to stderr prefixed `steadyblocks: error:`)

### `steadyblocks list [--json]`

```console
$ steadyblocks list
Steadyblocks components (registry v0.2.0, status: implemented unless noted):
  button   react yes  vue yes  react-native yes  (variants: primary/secondary/ghost/danger; sizes: sm/md/lg)
  input    react yes  vue yes  react-native yes  (sizes: sm/md/lg)
  dialog   react yes  vue yes  react-native yes  (sizes: sm/md/lg)
  card     react yes  vue yes  react-native yes  (variants: elevated/outlined/flat)
```

`--json` prints the same data machine-readably (for agents/scripts).

### `steadyblocks migrate`

Not implemented. There is no migration engine in this release; the command
exits 1 and points at the MCP `migration_plan` tool, which returns what
exists today and the planned phases. See docs/mcp.md.

## `steadyblocks.json`

```json
{
  "framework": "react",
  "palette": "harbour",
  "mode": "dark",
  "components": ["button"]
}
```

`framework` is one of `react` / `vue` / `react-native`; `palette` is one of
the 12 registry palettes; `mode` is `light` / `dark` (`system` React Native
only); `components` is the sorted list recorded by `add`.

## Implementation notes

- Zero runtime dependencies (Node stdlib only). Pure logic lives in
  `packages/cli/src/lib.ts` (exported as `@steadyblocks/cli/lib`) and is shared
  with `@steadyblocks/mcp`; `src/index.ts` is the thin bin shell.
- Registry data is embedded from `registry/registry.json` — the single
  source of truth — by `scripts/sync-registry.mjs` at build time into
  `src/registry.generated.ts` (committed so typecheck works pre-build; a
  test asserts the two stay identical). Edit `registry/registry.json`, never
  the generated file.
- The `STEADYBLOCKS_REGISTRY` remote-registry override in `.env.example` is not
  implemented; the CLI always uses the embedded registry.
