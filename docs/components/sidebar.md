# Sidebar

Navigation landmark with grouped links/buttons, current-page marking, and a collapse toggle.

```tsx
import { Sidebar } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:collapsed, @select, footer slot), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only

<Sidebar label="Primary" title="Steadyblocks"
  groups={[{ id: "main", label: "Main", items: [
    { id: "home", label: "Home", href: "/", current: true, icon: "home" },
    { id: "inbox", label: "Inbox", href: "/inbox", badge: "3", icon: "inbox" },
    { id: "settings", label: "Settings", icon: "settings" },
  ] }]} onSelect={track} />
```

- `label` names the nav landmark (required, distinct from other navs); `groups=[{ id, label, items: [{ id, label, href, current, disabled, badge, icon }] }]`; `title` and `footer` (Vue footer slot) compose around the list. Controlled (`collapsed`/`onCollapsedChange`, Vue `v-model:collapsed`) or uncontrolled (`defaultCollapsed`); `collapsible={false}` removes the toggle; `onSelect` (Vue `@select`) fires for every item activation.
- Web semantics: `nav` landmark, group headings + `ul`/`li` lists, items with `href` are real links and items without are real buttons (disabled items not focusable). Exactly one item may be `current`: `aria-current="page"` plus a visible Current cue — never colour alone; mark it from the router, Sidebar does not guess the route. Badge counts are text. The collapse toggle is a button with `aria-expanded` labelled "Collapse/Expand <label>"; items may carry `icon` (an IconName or an imported definition such as `homeIcon`, tree-shaken): expanded shows icon + label, collapsed shows the icon in the rail (label initial when no icon, never an empty box) with a title tooltip, full labels hide visually only, and items keep full accessible names (including badge); the footer hides visually when collapsed. Examples open expanded — `defaultCollapsed` is for app shells that restore a saved rail state, not first impressions. Natural Tab order, no roving tabindex in a nav landmark.
- React Native: labelled View, link/button Pressables ≥44dp with selected state on the current item and Current text, collapse toggle Pressable with expanded state, collapsed items show their icon (initial when no icon) with the full name as the label. No drawer/gesture behaviour is bundled.
- Semantic tokens only (`--sb-surface`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
