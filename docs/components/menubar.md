# Menubar

App-style command bar (File/Edit/View): `menubar` role with `menuitem` triggers, roving tabindex, and one `menu` open at a time. States: closed, open, hover, focus-visible, disabled, destructive. Sizes: `sm`, `md` (default), `lg`.

```tsx
import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator } from "@steadyblocks/react"; // or @steadyblocks/vue (@select), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/navigation.css"; // web only

<Menubar label="Project commands">
  <MenubarMenu value="file">
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onSelect={create}>New</MenubarItem>
      <MenubarSeparator />
      <MenubarItem variant="destructive" onSelect={remove}>Delete project</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu value="edit">
    <MenubarTrigger>Edit</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onSelect={undo}>Undo</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

- Use a menubar for app command sets; use NavigationMenu for site navigation links and DropdownMenu for a single action list. Label the menubar (`label`, default "Menu bar") and give every `MenubarMenu` a stable `value`.
- Tab reaches the menubar once (roving tabindex). ArrowLeft/ArrowRight/Home/End move between triggers (skipping disabled); Enter/Space/ArrowDown opens and focuses the first item, ArrowUp the last. Inside a menu: arrows wrap and skip disabled, Home/End jump, type-ahead matches, ArrowLeft/ArrowRight switch menus, Escape closes and returns focus to the trigger, Tab closes and moves on.
- Triggers carry `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`. Hovering another trigger while a menu is open switches menus (web). Activation fires `onSelect` (Vue `@select`), closes the menu and returns focus.
- Destructive items use `variant="destructive"` plus explicit wording — never colour alone. `MenubarShortcut` is decorative (`aria-hidden`).
- React Native: triggers are ≥44dp `menuitem` Pressables in a horizontal scroll row (sm via hitSlop); each menu opens in a native Modal panel (backdrop/Android back close).
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the trigger corner (`--sb-motion-fast`), including when switching menus. Focus lands immediately; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native keeps the native Modal presentation.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours and reduced motion respected.
