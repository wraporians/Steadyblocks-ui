# Item

List row for collections: static content, a real link, or a real button, inside a real list. Variants: `default`, `outline`, `muted`. Sizes: `sm`, `md`, `lg`. Parts: `ItemGroup`, `Item`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`.

```tsx
import { Item, ItemGroup } from "@steadyblocks/react"; // or @steadyblocks/vue (@click), @steadyblocks/react-native (onPress)
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/feedback.css"; // web only

<ItemGroup label="Projects">
  <Item variant="outline" title="Steadyblocks" description="Agent-ready components"
    meta="Updated today" href="/projects/steadyblocks" selected />
  <Item title="Orbit Forge" description="Idle merge tycoon" onClick={openOrbit} />
  <Item title="Archived import" description="Read-only" />
</ItemGroup>
```

- `ItemGroup` is a real list (`ul`/`li`), so count and position announce natively; pass `label` when the collection context is not obvious. `title` names the row; `description`/`meta` are supporting text, never colour or icon alone. `media` is decorative.
- Static by default (plain list content, no Tab stop). `href` makes the main content a real link; `onClick`/`@click`/`onPress` makes it a real button — never both, never a clickable `li`/`div`. Secondary actions go in `actions`/`ItemActions`, outside the main control, so interactives never nest.
- `selected` is fill + weight + a visible "✓ Selected" cue (`aria-current` on links, `aria-pressed` on buttons, selected state on React Native). `disabled` uses the native disabled button (link loses its `href` with `aria-disabled`); say why in `description`/`meta`.
- Tab reaches interactive items and their actions in list order; Enter activates links, Enter/Space buttons.
- React Native: labelled `View` group, interactive items are ≥44dp Pressables (link/button role, selected/disabled state), static items are plain Views.
- Semantic tokens and logical properties only (`--sb-surface-raised`, `--sb-border`, `--sb-muted`, `--sb-accent`, `--sb-focus`); forced colours respected.
