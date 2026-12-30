# Icon

200 original stroke icons on a 24 grid, one geometry source in core, rendered
as SVG on web and rotated segment Views on React Native — no icon font, no
emoji, no third-party icon dependency.

```tsx
import { HomeIcon, Icon } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/icon.css"; // web only

<HomeIcon />                                   {/* individual export: tree-shaken */}
<Icon name="settings" size="lg" />             {/* dynamic name: pulls the full set */}
<Icon paths={["M4 18 L12 6 L20 18"]} label="Peak" />
```

- **Prefer individual exports** (`HomeIcon`, `SettingsIcon`, … one per icon):
  bundlers drop the other 199 (guarded by `pnpm check:icon-bundle`).
  `Icon name="…"` is for genuinely dynamic names and pulls the full set by
  design. Definitions (`homeIcon`) import from `@steadyblocks/core` for
  data-driven APIs such as Sidebar items.
- Fully configurable in every framework: `name`, custom `paths` (SVG path
  data, flattened to the same stroke segments), `segments`, `definition`,
  `size` (`sm`/`md`/`lg` or px), `strokeWidth`, `color` (default
  `currentColor` on web, theme text on React Native), `label`,
  `decorative`, `rotate`, `flipHorizontal`, `flipVertical`, `viewBox`, plus
  class/style/data attributes on web and style/testID/accessibility props on
  React Native.
- Decorative by default (hidden from assistive tech): the surrounding
  control or text carries the name. Pass `label` only when the icon alone
  conveys meaning; it then renders as an image with that name. Never label
  an icon inside an already-labelled control, and never use emoji as icons.
- Icon is never a button or link and is not focusable; wrap it in a real
  control with its own accessible name.
- Sidebar items accept `icon`: an `IconName` or an imported definition
  (`homeIcon`, tree-shaken). Expanded shows icon + label, the collapsed rail
  shows the icon only (label initial when no icon), full accessible names
  always stay, web collapsed items carry a title tooltip.
- Searchable catalogue: Storybook `Components/Icon` (React and Vue) filters
  all 200 by name; the docs site Icon page lists the set.
- Semantic tokens or `currentColor` only; forced colours respected.
