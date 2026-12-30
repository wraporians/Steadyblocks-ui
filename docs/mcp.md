# MCP server — `@steadyblocks/mcp`

A Model Context Protocol server over stdio (newline-delimited JSON-RPC 2.0)
so AI coding agents install Steadyblocks correctly: detect the framework first,
then get exact import/CSS/install lines from the same registry the CLI uses.
Implemented with the Node standard library only — no MCP SDK dependency.
Tool logic is pure exported functions in `packages/mcp/src/tools.ts`
(`@steadyblocks/mcp/tools`); `src/index.ts` is the thin protocol shell
(`initialize`, `ping`, `tools/list`, `tools/call`).

> Published on npm as `@steadyblocks/mcp@0.2.0`; the config below works
> as-is. Inside this repo, point your MCP client at the built server
> instead: `node packages/mcp/dist/index.js` after `pnpm build`.

## Client config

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

(Locally, from a repo build: `"command": "node", "args": ["/path/to/steadyblocks/packages/mcp/dist/index.js"]`.)

## Tools

| Tool | What it does |
| --- | --- |
| `detect_framework` | Detect framework from `packageJson` (or `dependencies` map/list) + optional root `files` for package-manager detection. `react-native`/`expo` wins over `react`; svelte/angular/solid are detected with `adapterAvailable: false`. Call this before suggesting any import. |
| `list_components` | Components with variants/sizes/states and per-framework availability; pass `framework` to get an `available` flag per component. |
| `get_component` | Core spec (states, ARIA, keyboard, agent rules) from `@steadyblocks/core`; with `framework`, also the exact import line, CSS imports, install command and setup snippet. Errors clearly for unavailable combos (e.g. a svelte project — detected, no adapter yet). All 66 components are in react, vue and react-native. |
| `get_tokens` | Real token values from `@steadyblocks/tokens` for a palette/mode: semantic tokens, native tokens (incl. danger), CSS variables, theme selector, spacing/radius/fontSize scales, all 16 palette names. `mode: "system"` returns both resolved sets. `customTheme: {name, base, light, dark, status}` validates a bring-your-own palette and returns AA receipts plus CSS/DTCG/RN exports. |
| `install_component` | Install **plan** for a component: exact install command for the detected/given package manager, import line, CSS or provider setup, ordered steps, `executes: false`. It never runs installs or edits files. Accepts `framework`, or `packageJson`/`dependencies` to detect from. |
| `check_accessibility` | Static check of a usage `snippet` or prop `config` against the core spec rules: accessible name/label, placeholder-as-label, dialog title + controlled state, card click target, alert title, accordion/collapsible trigger labels, tabs list label + trigger/content pairs, toggle accessible name, aspect-ratio child name/ratio, breadcrumb label/current-page/items, button-group label/children, kbd interactivity/symbol name, typography variant/heading order, popover trigger/content+label, tooltip plain-text/non-interactive/trigger label, hover-card trigger/content+destination, sheet/drawer title+side, drawer handle honesty, field/input-group/input-otp/native-select/slider label and value rules, dropdown-menu trigger/items/destructive, select label/options/placeholder, table caption/headers/empty, pagination label/current/range, scroll-area label/bounds/nesting, alert-dialog title/description/confirm-label, context-menu label/items/destructive, menubar label/menus/items, navigation-menu label/links/current, toggle-group label/items/type, attachment name/metadata/remove-label/status, bubble variant/message/interactive, message author/time/status, message-scroller label/bounds/messages/latest, trace steps/step-status/label, empty title/description/action/heading-level, item title/group/interactive/selected, marker label/variant/interactive, direction dir/lang/native-force, toast title/variant/duration/dismiss-label/queue, calendar label/value/range/week-start, carousel label/items/autoplay/essential, combobox label/options/placeholder/empty, command title/items/trigger/destructive, resizable label/panels/direction/min, chart title/data/unit/type, code-block code/language/secrets, data-table label/columns/rows/page-size, date-picker label/value/range, questionnaire title/questions/options/submit, sidebar label/groups/current, separator/skeleton/spinner rules, focus-outline removal, hard-coded colours. Returns findings with severity, rule, message and fix. |
| `migration_plan` | **Not implemented yet** — structured `not_yet_implemented` result: what exists today, planned phases (tokens → primitives → blocks), and the manual adoption path. |
| `upgrade_diff` | **Not implemented yet** — `0.1.0` and `0.2.0` are both released, but the diff itself is not built yet. Returns a structured `not_yet_implemented` result. |

Tool errors are returned in-band (`isError: true` with
`{ error: <code>, message }`), per MCP convention — e.g.
`install_component { component: "dialog", framework: "svelte" }`
returns `error: "adapter_not_implemented"` explaining the Svelte adapter is
not implemented yet.

## Example session

```jsonc
// → tools/call detect_framework
{ "packageJson": { "dependencies": { "react": "^19", "expo": "~54" } },
  "files": ["package.json", "pnpm-lock.yaml"] }
// ← { "framework": "react-native", "evidence": ["expo"], "adapterAvailable": true,
//     "adapterPackage": "@steadyblocks/react-native", "packageManager": "pnpm", … }

// → tools/call install_component
{ "component": "button", "framework": "react-native", "packageManager": "pnpm" }
// ← { "installCommand": "pnpm add @steadyblocks/react-native",
//     "importLine": "import { Button } from \"@steadyblocks/react-native\";",
//     "cssImports": [], "setupSnippet": "<SteadyblocksProvider …>", "executes": false, … }

// → tools/call check_accessibility
{ "component": "input", "snippet": "<Input placeholder=\"Email\" />" }
// ← { "ok": false, "findings": [
//       { "severity": "error", "rule": "input-visible-label", … },
//       { "severity": "error", "rule": "input-placeholder-not-label", … } ], … }
```

## Honest limits

- `check_accessibility` is a textual snippet/config check against the core
  spec rules — not a DOM audit. It does not replace keyboard testing, axe,
  or VoiceOver/TalkBack on device.
- `migration_plan` / `upgrade_diff` describe intent, not capability. Do not
  present them to users as automated migration or version diffing.
- The server is read-only: no tool writes files, installs packages, or
  reaches the network. Registry data comes from `registry/registry.json`
  (embedded via `@steadyblocks/cli`), specs from `@steadyblocks/core`, token values
  from `@steadyblocks/tokens` — one source each, shared with the CLI.
