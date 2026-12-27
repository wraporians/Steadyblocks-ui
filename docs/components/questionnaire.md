# Questionnaire

Stepped questions — one `fieldset`/`legend` per step, progress text plus bar, required-step validation.

```tsx
import { Questionnaire } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:answers, v-model:step, @submit), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only

<Questionnaire title="Onboarding questions" onSubmit={save}
  questions={[
    { id: "role", label: "Your role?", type: "single", required: true,
      options: [{ value: "dev", label: "Developer" }, { value: "pm", label: "Product manager" }] },
    { id: "tools", label: "Tools you use", type: "multiple",
      options: [{ value: "react", label: "React" }, { value: "vue", label: "Vue" }] },
    { id: "notes", label: "Anything else?", type: "text", placeholder: "Optional" },
  ]} />
```

- `title` + `questions=[{ id, label, type: single|multiple|text, options, description, required, placeholder }]` are required data. Controlled (`answers`/`onAnswersChange`, `step`/`onStepChange`; Vue `v-model:answers`, `v-model:step`) or uncontrolled (`defaultAnswers`, `defaultStep`); answers hold a string (single/text) or string[] (multiple) per question id; `onSubmit` (Vue `@submit`) receives the final answers from the last step (`submitLabel` names the outcome).
- Web semantics: real form, one question per step inside `fieldset` with the question as `legend` — native radio group (arrows move and select), checkboxes, or a labelled textarea. Progress is text ("Question n of m · x of y answered", polite live region) plus a `progressbar` with `aria-valuenow`/`aria-valuetext` — never a bar alone. Back/Next are real buttons; a required unanswered question blocks Next with a `role="alert"` message tied via `aria-describedby`; optional questions may be skipped. Empty questions render `emptyText`.
- Keep one idea per question and option labels self-contained. Questionnaire is a stepped form, not a quiz scorer — scoring/branching belongs to the app.
- React Native: radio/checkbox Pressables ≥44dp with checked state, TextInput for text, progress text + bar Views, Back/Next Pressables, assertive error text.
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-accent`, `--sb-focus`); forced colours respected.
