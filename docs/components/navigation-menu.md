# NavigationMenu

Site navigation as a labelled `nav` landmark: real links plus disclosure triggers that open link panels. States: closed, open, hover, focus-visible, current, disabled. Orientations: `horizontal` (default), `vertical`.

```tsx
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/navigation.css"; // web only

<NavigationMenu label="Main">
  <NavigationMenuList>
    <NavigationMenuItem value="products">
      <NavigationMenuTrigger>Products</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul>
          <li><NavigationMenuLink href="/steadyblocks" active>Steadyblocks</NavigationMenuLink></li>
          <li><NavigationMenuLink href="/orbit">Orbit Forge</NavigationMenuLink></li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

- Links stay links: `NavigationMenuLink` renders a real anchor with `href`; never turn navigation into `menuitem`s (that is Menubar/DropdownMenu territory). Mark the current page with `active` (`aria-current="page"` plus fill and weight, never colour alone).
- Label the landmark (`label`, default "Main"; a distinct label per nav on the page). Disclosure triggers carry `aria-expanded` and `aria-controls`; one panel is open at a time.
- Tab moves through triggers and links in order. Enter/Space toggles a panel, ArrowDown opens it and focuses the first link, ArrowLeft/ArrowRight (ArrowUp/ArrowDown when vertical) move between triggers with Home/End, and Escape closes the panel and returns focus to its trigger.
- Controlled open panel (`value`/`onValueChange`, Vue `v-model`; `null` closes all) or uncontrolled (`defaultValue`). Panels hold links, not forms or actions.
- React Native: labelled list of link-role Pressables (≥44dp, `active` maps to selected state and `aria-current`); disclosure panels render inline below the trigger; navigation itself is the app's `onPress` (`href` is web parity).
- Enter motion is origin-aware CSS only: fade + scale .98→1 from the trigger corner (`--sb-motion-fast`). Focus is never delayed or moved by it; `data-sb-motion="none"`/`"reduced"` and `prefers-reduced-motion` make it instant. React Native panels stay inline.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours and reduced motion respected.
