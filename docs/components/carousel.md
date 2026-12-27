# Carousel

One visible slide at a time with previous/next and dot controls, position announced in words.

```tsx
import { Carousel } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:index, item slot), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/advanced-inputs.css"; // web only

<Carousel label="Featured projects" items={[
  { id: "alpha", title: "Alpha", description: "First project." },
  { id: "beta", title: "Beta", description: "Second project." },
]} />
```

- `label` names the set (required); `items=[{ id, title, description }]`, richer content via `renderItem` (Vue `item` slot). Control with `index`/`onIndexChange` (Vue `v-model:index`) or `defaultIndex`. `loop` wraps past the ends; without it previous/next disable at the ends.
- Web semantics: region with `aria-roledescription="carousel"`, each slide a group with `aria-roledescription="slide"` labelled "Slide n of m: <title>"; inactive slides are `hidden`, so their content leaves the tab order and accessibility tree. A polite live region announces the current slide; focus never moves on change.
- Keyboard: Tab reaches previous, slide content, next and dots; dots use roving tabindex with ArrowLeft/ArrowRight/Home/End selecting as they move; ArrowLeft/ArrowRight on the region (outside text inputs) move one slide.
- `autoPlay` (ms, clamped 3000–30000) is opt-in: a Pause/Play button appears, rotation pauses on hover and while focus is inside, and never runs under `prefers-reduced-motion`. Keep essential content outside the carousel too — hidden slides are not read until shown.
- React Native: current slide View labelled "Slide n of m: <title>", ≥44dp previous/next/dot Pressables with selected state, polite status text. Swipe is not implemented — the controls are the contract.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
