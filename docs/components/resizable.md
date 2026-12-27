# Resizable

Split panels with focusable separator handles: drag or keyboard, size announced as a percentage.

```tsx
import { Resizable } from "@steadyblocks/react"; // ResizablePanelGroup alias; or @steadyblocks/vue (v-model:sizes, panel slot), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/advanced-inputs.css"; // web only

<Resizable label="Editor layout" panels={[
  { id: "side", label: "Sidebar", description: "Navigation.", defaultSize: 30, minSize: 15, maxSize: 60 },
  { id: "main", label: "Editor", description: "Main content.", defaultSize: 70 },
]} />
```

- `label` names the group; `direction` is `horizontal` (side-by-side, default) or `vertical` (stacked). Panels are data — `{ id, label, description, defaultSize, minSize, maxSize }` in percent — with richer content via `renderPanel` (Vue `panel` slot). Control with `sizes`/`onSizesChange` (Vue `v-model:sizes`) or `defaultSizes`. Set `minSize` so panel content stays usable at the smallest size.
- Web semantics: each handle is a focusable `role="separator"` with `aria-orientation` (horizontal group = vertical separator), `aria-label="Resize <panel>"`, `aria-valuenow` = preceding panel size in percent, `aria-valuemin`/`aria-valuemax` its limits and `aria-valuetext="<Panel> size n percent"`; panels are labelled regions. The handle's hit area is wide even though the visible line is thin.
- Keyboard: Tab reaches each separator; ArrowLeft/ArrowRight (horizontal) or ArrowUp/ArrowDown (vertical) resize by 2%, PageUp/PageDown by 10%, Home/End to min/max. Pointer drag resizes live. Never make essential content reachable only by dragging.
- React Native: flex-proportioned Views; the handle is an adjustable Pressable (≥44dp) with increment/decrement accessibility actions, `accessibilityValue` percentage text, plus PanResponder drag.
- Semantic tokens only (`--sb-surface`, `--sb-border`, `--sb-accent`, `--sb-focus`); forced colours respected.
