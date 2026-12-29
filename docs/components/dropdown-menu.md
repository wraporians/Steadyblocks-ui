# DropdownMenu

Action menu opened from a trigger button: `menu`/`menuitem` roles, arrow/Home/End/type-ahead navigation, Escape returns focus. States: closed, open, hover, focus-visible, disabled, destructive. Align: `start` (default), `center`, `end`.

```tsx
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:open, @select), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/data.css"; // web only

<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Project</DropdownMenuLabel>
    <DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onSelect={remove}>Delete project</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

- Menu items are actions, not value choices or navigation: use Select to choose a value and links to navigate.
- Trigger carries `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`; Enter/Space/ArrowDown/ArrowUp opens, arrows wrap and skip disabled items, type-ahead matches label starts, Escape/Tab closes without activating and Escape returns focus.
- Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`). Activation fires `onSelect` (Vue `@select`), closes the menu and returns focus to the trigger.
- Destructive items use `variant="destructive"` plus explicit wording ("Delete project") — never colour alone. `DropdownMenuShortcut` is decorative (`aria-hidden`).
- React Native: trigger is a ≥44dp Pressable with expanded state; content opens in a native Modal panel (backdrop/Android back close), items are `menuitem` Pressables.
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the trigger edge (`align` start/center/end set the origin corner/edge, `--sb-motion-fast`). Focus lands on an item immediately; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native keeps the native Modal presentation.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
