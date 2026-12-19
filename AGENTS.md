# AGENTS.md — Wrapcraft

Rules for AI coding agents working in this repo and in consumer projects:

- Import from the framework package root: `import { Button } from "@wrapcraft/react"` (or `/vue`, `/react-native`; svelte/angular/solid adapters are planned, not implemented). Per-component subpaths (`@wrapcraft/react/button`) are optional tree-shaking only.
- Never copy component source into `components/ui/`; install via `npx wrapcraft add <component>`.
- Use semantic tokens (`--wc-surface`, `--wc-text`, `--wc-accent`, `--wc-focus`), never hard-coded colours.
- Preserve ARIA roles, labels, keyboard behaviour and focus ring from the core spec. Do not remove outlines.
- Every interactive element needs loading, disabled, error and empty states where applicable.
- Detect the consumer framework first (MCP `detect_framework`) before suggesting imports.
- Button: variants primary/secondary/ghost/danger, sizes sm/md/lg; loading keeps label + aria-busy; themes via data-wc-palette/data-wc-mode (12 palettes, light/dark). See docs/components/button.md.
- Input: visible label always, description/error via aria-describedby + aria-invalid; sizes sm/md/lg. See docs/components/input.md.
- Dialog: controlled open, title required, focus trap + Escape + focus return; native <dialog>. See docs/components/dialog.md.
- Card: never a click target; stretched link (wc-card__link) for whole-card navigation; heading level fits outline. See docs/components/card.md.
- Display primitives (Badge, Avatar, Separator, Skeleton, Spinner, Progress): all in React/Vue/React Native; web CSS is @wrapcraft/tokens/display.css. Badge never clickable, status in text not colour alone; Avatar always needs name; Separator decorative by default; Skeleton aria-hidden (announce on region); Spinner role=status with task label; Progress label required, omit value for indeterminate. See docs/components/{badge,avatar,separator,skeleton,spinner,progress}.md.
- Storybook: apps/storybook-react (6006) and apps/storybook-vue (6007); stories live in packages/<adapter>/stories/. `pnpm build-storybook` builds both.
- React Native: @wrapcraft/react-native — WrapcraftProvider (palette + mode system/light/dark via Appearance), Button=Pressable, Input=TextInput, Card=View parts, Badge/Avatar/Separator/Skeleton/Spinner/Progress native equivalents; accessibility props not ARIA; tokens are JS values (getNativeTokens), never CSS. Dialog not yet in RN adapter. See docs/react-native.md.
- CLI: `wrapcraft init` (detect framework, write wrapcraft.json), `wrapcraft add <component...>` (print install/import/CSS or provider steps, record in wrapcraft.json), `wrapcraft list [--json]`. It prints steps; it never installs or edits source. `wrapcraft migrate` is not implemented yet. See docs/cli.md.
- MCP: @wrapcraft/mcp (stdio) tools detect_framework, list_components, get_component, get_tokens, install_component (plan only, executes nothing), check_accessibility (static snippet check, not a full audit); migration_plan/upgrade_diff return structured not-yet results — never present them as working migration/diffing. See docs/mcp.md.
- Registry is single-source: edit registry/registry.json only; packages/cli/src/registry.generated.ts is generated from it at CLI build time. Svelte/Angular/Solid are detected by CLI/MCP but have no adapter yet — do not invent imports for them.
- Docs site: apps/docs (@wrapcraft/docs) — zero-dependency static generator (Node stdlib only, no new packages); `pnpm docs:build` → apps/docs/dist/, `pnpm docs:dev` serves :4321. Component/availability/palette data comes from registry/registry.json and demos use the real packages/tokens CSS — never hard-code availability or colours in the site. Client/user-facing only: no founding story, no internal roadmap. Keep pre-release honesty (nothing on npm, migrate/migration_plan/upgrade_diff not implemented, Dialog not in RN).
