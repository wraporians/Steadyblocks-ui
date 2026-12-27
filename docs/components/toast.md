# Toast

Transient notification stack with a queue: polite/assertive live regions, labelled dismiss, pause on hover/focus. Variants: `info`, `success`, `warning`, `danger`. Positions: `top-start`, `top-end`, `bottom-start`, `bottom-end` (logical sides flip under rtl). Parts: `ToastProvider`, `useToast`, `Toast`, `ToastViewport`.

```tsx
import { ToastProvider, useToast } from "@steadyblocks/react"; // or @steadyblocks/vue (@dismiss/@action), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/feedback.css"; // web only

<ToastProvider position="bottom-end" maxToasts={3}>{/* app */}</ToastProvider>

// anywhere below:
const { toast, dismiss } = useToast();
toast({ title: "Project saved", variant: "success" });
toast({ title: "Message deleted", actionLabel: "Undo", onAction: undo, duration: 8000 });
```

- `title` is required visible text naming what happened; `description` adds detail — never colour or icon alone. Each toast is its own live region: `role="status"`/`aria-live="polite"` for info/success, `role="alert"`/`aria-live="assertive"` for warning/danger, `aria-atomic` so title + description announce together. `ToastViewport` is a labelled region (default "Notifications"), not a live region, so nothing announces twice.
- Controlled queue: the provider owns the stack — `toast(input)` returns an id, `dismiss(id)` removes one, reusing an id replaces instead of duplicating. At most `maxToasts` (default 3, max 5) show at once; extras queue FIFO and only enter the live region when promoted, and the total queue is capped so bursts cannot flood. Coalesce bursts into one summary toast.
- Auto-dismiss after `duration` (default 5000ms, clamped 1000–30000; `0` = persistent) pauses on hover and while focus is inside, then resumes with the remaining time. Dismiss is a real button labelled "Dismiss notification: <title>"; Escape while focus is inside dismisses. Toasts never steal focus; motion is removed under `prefers-reduced-motion`.
- Use persistent toasts (or Alert/Dialog) for anything the user must act on; reserve assertive variants for things that truly interrupt.
- React Native: polite/assertive live-region Views, ≥44dp dismiss/action Pressables, timer pauses while a control is focused/pressed (no hover on native), viewport anchors resolve logical start/end through the current direction.
- Semantic tokens only (`--sb-surface-raised`, `--sb-border`, `--sb-success`, `--sb-warning`, `--sb-danger`, `--sb-focus`); forced colours respected.
