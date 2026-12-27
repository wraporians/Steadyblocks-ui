# Breadcrumb

Trail back to the home page. Parts: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` — or pass `items`. States: default, current, hover, focus-visible.

```tsx
import { Breadcrumb } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/layout.css"; // web only

<Breadcrumb
  maxItems={4}
  items={[
    { label: "Home", href: "/" },
    { label: "Settings", href: "/settings" },
    { label: "Billing", current: true },
  ]}
/>
```

- Web: `<nav aria-label="Breadcrumb">` (rename with `label` only when a page has several breadcrumbs) wrapping an ordered list (`ol`/`li`), so position and count are announced.
- The last item — or the one with `current: true` — is plain text with `aria-current="page"`, never a link to itself. Ancestors are real links with `href`s; Tab reaches them in order.
- Separators are `aria-hidden` decoration (`separator` prop, default `/`). Long trails collapse with `maxItems` (first item, ellipsis with "More pages" screen-reader text, tail) — the current page always stays visible.
- Parts mode composes the same structure by hand; `BreadcrumbEllipsis` marks a manually collapsed middle.
- React Native: links are `Pressable` with `accessibilityRole="link"` and ≥44dp targets; navigation is the app's job via `onNavigate(item)`. The current page is text with selected state and a "Current page" hint; separators are hidden from VoiceOver/TalkBack.
- Current page is weight + colour, never colour alone; focus ring is 2px `--sb-focus` on `:focus-visible`. Semantic tokens only.
