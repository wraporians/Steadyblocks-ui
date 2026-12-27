# Command

Command palette: modal dialog with a search combobox and a grouped listbox of commands.

```tsx
import { Command } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:open, @select), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/advanced-inputs.css"; // web only

<Command title="Command palette" triggerLabel="Open command palette" shortcut
  onSelect={(item) => run(item.id)} items={[
    { id: "new", label: "Create project", group: "Actions", shortcut: "⌘N", keywords: ["add"] },
    { id: "theme", label: "Toggle theme", group: "View" },
  ]} />
```

- `title` names the palette; `items=[{ id, label, description, group, keywords, shortcut, disabled }]`; `onSelect(item)` fires on Enter/click (Vue `@select`). Open via the built-in `triggerLabel` button and/or controlled `open`/`onOpenChange` (Vue `v-model:open`), `defaultOpen` uncontrolled. `shortcut` enables Cmd/Ctrl+K on web — check it does not clash with the host app.
- Labels are verbs naming the outcome ("Create project", "Delete project", never bare "Delete"); destructive commands say so in the label, and every command must also be reachable outside the palette.
- Web semantics: native `<dialog>` `showModal` labelled by the title; search input is a combobox (`aria-expanded`, `aria-controls`, `aria-activedescendant`) over a `listbox` of options grouped with `role="group"`; shortcut hints are `aria-hidden` decoration; no matches shows `emptyText` and announces it politely. Focus moves to the search input on open, is trapped while open, and returns to the trigger on close (select, Escape, backdrop or Close button).
- Keyboard: typing filters; ArrowDown/ArrowUp move the highlight (wrapping, skipping disabled), Home/End jump, Enter runs the highlighted command and closes, Escape closes without running anything.
- React Native: Modal palette (`accessibilityViewIsModal`) with TextInput filter and ≥44dp command Pressables (button role, disabled state, group named in text); Android back closes without selecting; no global Cmd/Ctrl+K on native.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours respected.
