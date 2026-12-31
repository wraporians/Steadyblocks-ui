# Steadyblocks

UI components for React, Vue 3, and React Native, built from one
framework-neutral spec per component. The spec fixes the states, keyboard
behaviour, ARIA (or React Native accessibility props), and the rules a coding
agent must follow. Each adapter is a thin rendering of that spec, not a
separate design that happens to share a name.

67 components. No third-party runtime dependencies. Theming is semantic
tokens, not hard-coded colours. A CLI, an MCP server, a machine-readable
registry, and `llms.txt` expose the same contracts to AI coding agents, so an
agent installs a component the way the docs say instead of guessing an import
path.

Docs: <https://steadyblocks.dev> ·
Registry: <https://steadyblocks.dev/registry.json> ·
Agent index: <https://steadyblocks.dev/llms.txt>

> **Status: `0.2.0` is published on npm** (all seven `@steadyblocks/*`
> packages, with provenance attestations). APIs can still change before
> `1.0.0`; pin exact versions if that matters to you.

## Why it is built this way

Most component libraries are written for one framework and ported later, if
at all. The port drifts: the Vue dialog traps focus differently from the
React one, the React Native button forgets the busy state. I did not want to
maintain three libraries that agree only in screenshots.

So the contract lives in `@steadyblocks/core`: variants, sizes, states, ARIA
roles, keyboard handling, and agent rules, with no framework imports. Pure
helpers (tab order in a dialog, pagination ranges, calendar grids) are plain
functions in core and unit-tested without a DOM. Adapters render native
elements — a real `<button>`, `<input>`, `<dialog>`, `<select>` on web;
`Pressable`, `TextInput`, `Modal` on React Native — and apply the class names
or token values the spec defines. Where the platform already does the right
thing (Space toggling a native checkbox, arrow keys in a radio group), we use
the platform instead of reimplementing it in JavaScript.

Two consequences worth knowing before you adopt it:

- **You install packages; you do not copy component source into your repo.**
  Upgrades are a version bump, and the accessibility contract cannot be
  edited away by accident in one app. If you want to own and modify the
  source of every component, this is the wrong library.
- **Styling is CSS files plus tokens, not a utility framework.** On web you
  import `tokens.css` once and one small CSS file per component group you
  use. There is no Tailwind requirement and no CSS-in-JS runtime. React
  Native gets the same tokens as JavaScript values; there is no CSS there.

## Packages

| Package | What it is |
| --- | --- |
| `@steadyblocks/core` | Framework-neutral specs: states, ARIA, keyboard, agent rules, pure helpers |
| `@steadyblocks/tokens` | Palettes, semantic tokens, comfort axes, component CSS |
| `@steadyblocks/react` | React adapter (peer: React 18 or 19) |
| `@steadyblocks/vue` | Vue 3 adapter (peer: Vue `^3.5.0`) |
| `@steadyblocks/react-native` | React Native adapter (peers: React 18/19, React Native `>=0.73`) |
| `@steadyblocks/cli` | `steadyblocks init/add/list` — detects your framework, prints exact setup steps |
| `@steadyblocks/mcp` | MCP server (stdio) so coding agents get the same steps programmatically |

`core`, `tokens`, and `cli` have no runtime dependencies at all. The adapters
depend only on `core` and `tokens` plus their framework peer. The MCP server
is Node standard library only — no MCP SDK.

## Install

```console
# React
pnpm add @steadyblocks/react@0.2.0 @steadyblocks/tokens@0.2.0

# Vue 3
pnpm add @steadyblocks/vue@0.2.0 @steadyblocks/tokens@0.2.0

# React Native (tokens come through the provider)
pnpm add @steadyblocks/react-native@0.2.0
```

Or let the CLI work out which one you need. It reads your `package.json`,
detects the framework and package manager, writes `steadyblocks.json`, and
prints the install, import, and CSS steps. It does not run installs or edit
your source — you, or your agent, run the printed commands. That restraint is
deliberate: the same plan logic backs the MCP `install_component` tool, so a
human and an agent following the plan do exactly the same thing.

```console
npx @steadyblocks/cli@0.2.0 init --palette harbour --mode dark
npx @steadyblocks/cli@0.2.0 add button input dialog
npx @steadyblocks/cli@0.2.0 list
```

Detection order matters and is handled: `react-native`/`expo` wins over
`react`, `next` maps to React, `nuxt` to Vue. Svelte, Angular, and Solid are
detected, but their adapters are not implemented, and `init` says so instead
of inventing imports for them.

## Usage

### React

Import from the package root. Import the token CSS once in your app entry,
plus the CSS for the component groups you use (`button.css`, `input.css`,
`form.css`, … — `steadyblocks add` prints the exact list).

```tsx
import { Button, Input } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
import "@steadyblocks/tokens/input.css";

type Props = {
  saving: boolean;
  error?: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

export function SignInForm({ saving, error, onSubmit }: Props) {
  return (
    <form onSubmit={onSubmit}>
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        required
        description="Work email only."
        error={error}
      />
      <Button type="submit" loading={saving}>
        Sign in
      </Button>
    </form>
  );
}
```

`loading` keeps the label visible, sets `aria-busy`, and disables activation.
`error` wires `aria-describedby` and `aria-invalid` and renders the message
with `role="alert"`. A placeholder is never accepted as a label.

### Vue

Same props, Vue idioms where state is involved (`v-model`, `v-model:open`).

```vue
<script setup>
import { ref } from "vue";
import { Button, Input } from "@steadyblocks/vue";

const saving = ref(false);
function onSubmit() { /* your sign-in call */ }
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
import "@steadyblocks/tokens/input.css";
</script>

<template>
  <form @submit.prevent="onSubmit">
    <Input label="Email" type="email" name="email" autocomplete="email" required />
    <Button type="submit" :loading="saving">Sign in</Button>
  </form>
</template>
```

### React Native

No CSS. Wrap the app root in the provider once; `mode="system"` follows the
OS appearance setting.

```tsx
import { useState } from "react";
import { SteadyblocksProvider, Button, Input } from "@steadyblocks/react-native";

export default function App() {
  const [saving, setSaving] = useState(false);
  return (
    <SteadyblocksProvider palette="harbour" mode="system" comfort={{ density: "comfortable", motion: "full", textSize: "standard" }}>
      <Input label="Email" keyboardType="email-address" autoComplete="email" required />
      <Button loading={saving} onPress={() => setSaving(true)}>
        Sign in
      </Button>
    </SteadyblocksProvider>
  );
}
```

All 67 components ship in the React Native adapter, including `Dialog`
(native `Modal`, `accessibilityViewIsModal`, same controlled
`open`/`onClose`/`title` API as web). The registry records availability per
component, and the CLI/MCP refuse an unavailable combination (for example a
Svelte project, detected but with no adapter yet) with a clear error rather
than a broken import.

## Components

67 of 67 in the registry, in React, Vue, and React Native.
Grouped the way the CSS files are grouped, so you can see what a group costs
you in imports:

| Group | Components |
| --- | --- |
| Core | Button, Input, Dialog, Card |
| Display | Badge, Avatar, Separator, Skeleton, Spinner, Progress |
| Form | Label, Textarea, Checkbox, Switch, Radio Group |
| Disclosure | Alert, Accordion, Collapsible, Tabs, Toggle |
| Layout | Aspect Ratio, Breadcrumb, Button Group, Kbd, Typography |
| Overlay | Popover, Tooltip, Hover Card, Sheet, Drawer |
| Advanced form | Field, Input Group, Input OTP, Native Select, Slider |
| Data | Dropdown Menu, Select, Table, Pagination, Scroll Area |
| Navigation | Alert Dialog, Context Menu, Menubar, Navigation Menu, Toggle Group |
| Agent/chat | Attachment, Bubble, Message, Message Scroller, Trace |
| Feedback | Empty, Item, Marker, Direction, Toast |
| Advanced inputs | Calendar, Carousel, Combobox, Command, Resizable |
| Final | Chart, Code Block, Data Table, Date Picker, Questionnaire, Sidebar |

The agent/chat group exists because chat and agent UIs keep rebuilding the
same pieces badly: a message with author/time/status as words (not colour),
an attachment whose remove button names the file, a trace of agent steps with
a polite live-region summary. Per-component contracts — props, states,
keyboard, agent rules — are in `docs/components/` and on the docs site.

## Theming

One contract for web and React Native, from `@steadyblocks/tokens`. Four
curated palettes, each light and dark: `level` (default), `harbour`,
`graphite`, `kiln`. Twelve earlier palettes still resolve so existing
configs keep working — `comfort-sage`/`ocean-depth`/`slate-mono`/
`terracotta` are aliases of the curated four, the other eight are
deprecated hue rotations; do not pick any of them for new work. Contrast
receipts for the curated palettes are generated in
`docs/contrast-receipts.md` and checked by the pre-publish audit.

```html
<html data-sb-palette="harbour" data-sb-mode="dark">
```

Components read semantic tokens only — `--sb-surface`, `--sb-text`,
`--sb-accent`, `--sb-focus`, status pairs such as `--sb-danger` /
`--sb-on-danger`. No adapter hard-codes a colour. If you write your own
components next to these, use the same variables and they will follow the
theme. On React Native, `getTokens(palette, mode)` returns the same values
as JavaScript objects (`getNativeTokens` is a deprecated alias), and
`SteadyblocksProvider` takes the comfort axes as
`comfort={{ density, motion, textSize }}` (the individual props are also
accepted and win).

Comfort is separate from palette. Three axes, set on the same root element,
because a dark theme that still hurts to read is not finished:

| Attribute | Values | Effect |
| --- | --- | --- |
| `data-sb-density` | `compact` / `comfortable` (default) / `spacious` | Control height 36/44/52px, padding, gaps |
| `data-sb-motion` | `full` (default) / `reduced` / `none` | Transition durations; `prefers-reduced-motion` zeroes them regardless |
| `data-sb-text-size` | `standard` (default) / `large` / `larger` | Font scale 1 / 1.125 / 1.25 |

Keep touch targets at `comfortable` or `spacious`; `compact` is for dense
desktop surfaces. Full detail in `docs/theming.md`.

## Accessibility

This is a contract, not a claim on a landing page. Each component spec in
`@steadyblocks/core` states its roles, labels, keyboard behaviour, and focus
rules, and the adapters are tested against it. The rules that show up most:

- Native elements first. Buttons are `<button>`, dialogs use `<dialog>` with
  `showModal`, selects are real `<select>` unless you choose the custom
  `Select` deliberately.
- Every control has a visible label. Description and error text are wired
  with `aria-describedby`; errors set `aria-invalid` and are announced.
- Focus is visible (2px `--sb-focus` outline, 2px offset, `Highlight` in
  forced-colours mode) and returns to the opener when an overlay closes.
  Modal surfaces trap focus; non-modal ones never do.
- Status is never colour alone. Alerts, badges, markers, and destructive
  menu items carry the meaning in text.
- Every palette/mode pair is test-enforced at WCAG AA (≥4.5:1 for text,
  muted, accent, on-accent, and status pairs; ≥3:1 for focus) in
  `packages/tokens/test`.
- React Native targets are at least 44dp (small sizes use `hitSlop`), with
  `accessibilityRole`/`Label`/`State` mirroring the web contract.

Honest limits: the MCP `check_accessibility` tool is a static check of a
snippet against the spec rules. It catches a missing label or a placeholder
used as one; it is not a DOM audit and does not replace keyboard testing,
axe, or VoiceOver/TalkBack on a device. React Native on-device rendering is
preview-gated — the logic is unit-tested in Node, device checks are still
owed before this is called done.

## For AI coding agents

Agents guess. They guess import paths, invent props, drop the CSS import, and
remove the focus outline to make a screenshot look clean. Steadyblocks gives
them the contract in forms they can actually read, all generated from the
same registry so they cannot disagree with each other:

- **`llms.txt`** — the whole library in one file: imports, CSS, per-component
  rules. Point an agent at <https://steadyblocks.dev/llms.txt>.
- **`registry.json`** — machine-readable component list with per-framework
  availability, variants, sizes, states, and required styles.
- **`AGENTS.md`** in this repo — the rules for agents working in a consumer
  project: import from the package root, never copy source into
  `components/ui/`, semantic tokens only, preserve ARIA and the focus ring,
  detect the framework before suggesting imports.
- **CLI** — `steadyblocks add <component>` prints the exact install/import/CSS
  steps for the detected framework.
- **MCP server** — the same plans as tools, for agents that speak MCP.
- **`skills/`** — reusable agent skills and the standing guardrails rule
  set for LLMs working in or on this repo: unslop/anti-slop UI rules,
  humanise-voice copy, verified codebase changes, external-skill
  adoption, launch clips and social publishing QA. Instructions only, no
  scripts or hooks; start at [`skills/README.md`](skills/README.md) for
  the index and rank order.

### MCP setup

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

Working in this repo instead? Point your client at the built server:
`"command": "node", "args": ["/path/to/steadyblocks/packages/mcp/dist/index.js"]`
after `pnpm build`.

| Tool | What it does |
| --- | --- |
| `detect_framework` | Framework + package manager from `package.json`; call before suggesting any import |
| `list_components` | Components with variants/sizes/states and per-framework availability |
| `get_component` | Core spec, plus exact import/CSS/install lines for a framework |
| `get_tokens` | Real token values for a palette/mode, scales, comfort axes |
| `install_component` | Ordered install plan, `executes: false` — it never runs installs or edits files |
| `check_accessibility` | Static snippet/config check against the spec rules (see limits above) |
| `migration_plan` | **Not implemented.** Returns a structured `not_yet_implemented` result |
| `upgrade_diff` | **Not implemented yet,** even though `0.1.0` and `0.2.0` are both released |

The server is read-only. No tool writes files, installs packages, or reaches
the network. `steadyblocks migrate` is likewise not implemented and says so.
I would rather ship a tool that admits what it cannot do than one that
pretends to migrate your codebase.

## Architecture

```text
registry/registry.json        single source: components, availability, themes, tooling
        │
        ├── apps/site         steadyblocks.dev SPA; examples generated from stories,
        │                     running the published @steadyblocks/react package (pinned)
        ├── apps/docs         static docs generator, generated from the registry
        ├── llms.txt          agent index
        ├── skills/           reusable agent skills + LLM guardrails
        └── packages/cli      registry embedded at build time (generated, test-asserted)
                └── packages/mcp   same engine, exposed as MCP tools

packages/core     specs + pure helpers, no framework imports, no dependencies
packages/tokens   palettes, semantic tokens, comfort axes, component CSS
packages/react    thin adapter: native elements + core class contract
packages/vue      thin adapter: same contract, Vue state idioms
packages/react-native  thin adapter: Pressable/TextInput/Modal, tokens as JS values
```

The registry is edited in one place. The CLI embeds it at build time, the
docs site is generated from it, and the pre-publish audit fails if the
registry, adapters, docs, stories, and agent files disagree about what
exists. That audit is the reason the counts in this README can be trusted:
they are checked, not remembered.

Versioning is one shared semver across the registry and every package. There
are no changesets; a release is dry-run by default and publishing is a
manual, explicit step. See `docs/release.md`.

## Development

pnpm workspace, Turborepo for task fan-out. Node version follows the repo's
toolchain (pnpm 9.15.0 is pinned in `package.json`).

```console
pnpm install
pnpm build            # all packages
pnpm lint             # real ESLint, per package
pnpm typecheck
pnpm test
pnpm storybook:react  # :6006
pnpm storybook:vue    # :6007
pnpm docs:dev         # static docs generator on :4321
pnpm --filter @steadyblocks/site dev   # steadyblocks.dev SPA (published packages, pinned)
pnpm test:coverage    # c8 over built dist + docs/scripts, thresholds enforced
pnpm audit:prepublish # nine-phase gate; non-zero exit on any unwaived FAIL
```

The public site (`apps/site`, steadyblocks.dev) is a Vite SPA in this
monorepo that depends on the published `@steadyblocks/react` and
`@steadyblocks/tokens` packages at an exact pinned version (root `.npmrc`
disables workspace linking), with live examples for 66 of 67 components (Icon catalogue preview until it ships)
generated from the React stories. What visitors see is what installing
gets them; upgrading the site is a deliberate pin bump after each publish.
`apps/docs` remains the zero-dependency static generator driven by the
registry. If the docs and the packages ever disagree, that is a build
bug, not a documentation lag.

## Contributing

Read `CONTRIBUTING.md` first. The short version:

1. Branch from `main`, keep PRs small and single-purpose.
2. A component is not done until it has a core spec, states, a keyboard/ARIA
   contract, agent rules, a story, and tests — in every shipped adapter. A
   batch is not done until the registry, README, `llms.txt`, `AGENTS.md`,
   CLI/MCP notes, docs pages, and stories land in the same PR.
3. Docs update in the same PR as code. Never later.
4. Run `pnpm lint && pnpm typecheck && pnpm test` before requesting review,
   and `pnpm audit:prepublish` before any publish.

## Status and limits, in one place

- `0.2.0` is published on npm with provenance attestations. APIs can change
  before `1.0.0`.
- React, Vue, and React Native: all 67 components, `Dialog` included
  (native `Modal` on React Native).
- Svelte, Angular, Solid: detected by CLI/MCP, no adapters yet.
- `steadyblocks migrate`, MCP `migration_plan` and `upgrade_diff`: not
  implemented, and they say so when called.
- `check_accessibility` is a static snippet check, not an audit.
- React Native on-device checks are preview-gated.
- Twelve palettes are deprecated/aliases but still resolve; removal is a
  future major-version decision.

## License

MIT. See `LICENSE`.

