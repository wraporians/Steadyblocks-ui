# Empty

Empty state for zero results: polite status announcement, real heading, description and one recovery action. Variants: `default`, `outline`. States: default, outline, with-icon, with-action.

```tsx
import { Empty } from "@steadyblocks/react"; // or @steadyblocks/vue (@action), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/feedback.css"; // web only

<Empty variant="outline" icon="○" title="No projects yet"
  description="Create your first project to get started."
  actionLabel="Create project" onAction={createProject} />
```

- `title` is required and renders as a heading — set `headingLevel` (2 default, 3/4) to fit the page outline. `description` says why it is empty and what to do next; the `icon` is decorative (`aria-hidden`).
- The container is `role="status"` labelled by the title and described by the description, so an empty result announces politely when it replaces loading or content. Focus never moves to it.
- One clear recovery action: `actionLabel` with `onAction` (button) or `href` (link), or action children/`EmptyAction` (slots in Vue). Never a clickable container.
- Show Empty only after loading finishes with zero results — Skeleton/Spinner with `aria-busy` while loading, Alert for errors.
- React Native: polite live-region `View`, title is an accessibility header, action is a ≥44dp Pressable (button or link role when `href` is set; opening is the app `onAction`).
- Semantic tokens only (`--sb-surface`, `--sb-border`, `--sb-muted`, `--sb-accent`, `--sb-focus`); forced colours and reduced motion respected.
