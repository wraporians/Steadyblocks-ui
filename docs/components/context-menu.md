# ContextMenu

Action menu for a labelled region, opened by right-click, long-press, Shift+F10 or the ContextMenu key: `menu`/`menuitem` roles with the same keyboard model as DropdownMenu. States: closed, open, hover, focus-visible, disabled, destructive.

```tsx
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:open, @select), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/navigation.css"; // web only

<ContextMenu label="Project actions">
  <ContextMenuTrigger>Right-click this project card</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuLabel>Project</ContextMenuLabel>
    <ContextMenuItem onSelect={rename}>Rename</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive" onSelect={remove}>Delete project</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

- `label` is required: it names the trigger region (`aria-label`, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`) and the menu itself — say what the actions apply to.
- Right-click opens at the pointer; long-press (touch/pen) and Shift+F10/ContextMenu key open and focus the first item. Arrows wrap and skip disabled items, Home/End jump, type-ahead matches label starts, Escape/Tab closes without activating and Escape returns focus to the trigger region.
- Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`). Activation fires `onSelect` (Vue `@select`), closes the menu and returns focus.
- Destructive items use `variant="destructive"` plus explicit wording ("Delete project") — never colour alone. `ContextMenuShortcut` is decorative (`aria-hidden`).
- The same actions must be reachable without right-click/long-press (a visible button or menu elsewhere); never hide the only path to an action in a context menu.
- React Native: trigger is a ≥44dp long-press region (`accessibilityHint` "Long press for actions"); content opens in a native Modal panel (backdrop/Android back close), items are `menuitem` Pressables.
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the pointer (keyboard/long-press: the trigger corner), `--sb-motion-fast`. Focus lands on the first item immediately; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native keeps the native Modal presentation.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
