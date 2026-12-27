# Trace

Agent run trace from step data: summary line, ordered steps with status and duration in words, expandable detail per step. Step statuses: `pending`, `running`, `succeeded`, `failed`, `skipped`. States: those plus expanded/collapsed.

```tsx
import { Trace } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:expanded-ids), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/agent-chat.css"; // web only

<Trace label="Agent trace — fix run" defaultExpandedIds={["write"]} steps={[
  { id: "search", label: "Search docs", status: "succeeded", durationMs: 800 },
  { id: "write", label: "Write fix", status: "failed", durationMs: 1200,
    description: "Tests failed", detail: "AssertionError: expected registry 50" },
  { id: "retry", label: "Retry with fix", status: "running" },
]} />
```

- `steps` is data with stable ids: `{ id, label, status, durationMs?, description?, detail? }`. The summary renders automatically ("1 of 3 steps succeeded, 1 failed, 1 running · 2 s total", core `traceSummary`) as an `aria-live="polite"` line; the region is `aria-busy` while any step runs. Do not repeat the summary yourself.
- Status and duration are text (`Succeeded · 800 ms`), never spinner/check icon or colour alone; markers are `aria-hidden`. Put the one-line outcome in `description` and raw tool output/errors in `detail` — never secrets or full prompts.
- Steps with `detail` get a toggle button (`aria-expanded`/`aria-controls`, labelled "Show/Hide details for <step>") and a detail region labelled by it; detail is selectable pre-wrap text in a bounded scroll region. Controlled via `expandedIds`/`onExpandedChange` (Vue `v-model:expanded-ids`) or uncontrolled `defaultExpandedIds` — failed steps are good default-expanded candidates.
- Tab reaches each toggle in step order; Enter/Space expands/collapses.
- React Native: ordered Views, toggles are ≥44dp Pressables with `accessibilityState` expanded, summary is a polite live region, detail text is selectable.
- Semantic tokens only (`--sb-surface-raised`, `--sb-border`, `--sb-muted`, `--sb-success`, `--sb-danger`, `--sb-focus`); forced colours and reduced motion respected.
