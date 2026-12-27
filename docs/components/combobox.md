# Combobox

Filterable single-select: combobox text input over a listbox, for lists too long for Select.

```tsx
import { Combobox } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/advanced-inputs.css"; // web only

<Combobox label="Framework" value={value} onValueChange={setValue}
  emptyText="No frameworks match" options={[
    { value: "react", label: "React", group: "Web", description: "UI library" },
    { value: "rn", label: "React Native", group: "Mobile" },
  ]} />
```

- Visible `label` required (placeholder is a prompt, not the label). Options carry stable `value`/`label` plus optional `description`, `group`, `keywords` (all searched) and `disabled`. Control with `value`/`onValueChange` (Vue `v-model`) or `defaultValue`; `name` renders a hidden form field; a Clear button appears once a value is chosen.
- Web semantics: input `role="combobox"` with `aria-expanded`, `aria-controls`, `aria-autocomplete="list"` and `aria-activedescendant` on the highlighted option (focus stays in the input); popup `role="listbox"` of `role="option"` with `aria-selected`; a polite live region announces "n options available" / the `emptyText` no-match state, which is also visible text in the listbox. `description`/`error` wire `aria-describedby`, error sets `aria-invalid` and announces assertively.
- Keyboard: typing filters and highlights the first enabled match; ArrowDown/ArrowUp move (wrapping, skipping disabled), Home/End jump, Enter commits, Escape closes and restores the selected label, Tab closes and moves on. Typed text matching no option never becomes a value — use Input for free text, Select/NativeSelect for short fixed lists.
- React Native: TextInput filter over radio-role option Pressables (selected/disabled state, ≥44dp), each option its own focus target — there is no `aria-activedescendant` on native; result count is a polite live region.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours respected.
