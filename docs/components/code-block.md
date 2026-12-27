# CodeBlock

Code in `pre`/`code` with a language label header and an announced copy button. No syntax-highlighting dependency is bundled — code renders as plain text in semantic tokens.

```tsx
import { CodeBlock } from "@steadyblocks/react"; // or @steadyblocks/vue (@copy), @steadyblocks/react-native (onCopy)
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/final-components.css"; // web only

<CodeBlock title="install.ts" language="ts" showLineNumbers
  code={"import { Button } from \"@steadyblocks/react\";"} />
```

- `code` is the exact string (required); `language` names the syntax for the header (`ts` → TypeScript, unknown languages title-cased); `title` names the snippet/filename; `showLineNumbers` adds visual numbers (`aria-hidden`, never read as code); `copyable={false}` removes the button.
- Web semantics: header with title + language text, copy is a real button labelled "Copy code: <title>" (or "Copy <language> code"), success/failure announced in a polite live region and shown as text. The `pre` is keyboard-focusable (`tabIndex 0`, labelled) so long lines scroll by keyboard.
- Copy uses the clipboard API on web with an announced manual-copy fallback message. Never put secrets in samples — the button makes them one click from anywhere.
- React Native: selectable monospace Text in a horizontal ScrollView; copy delegates to `onCopy(code)` because the app owns its clipboard — without it the button honestly reports copy is not wired up.
- Semantic tokens only (`--sb-surface`, `--sb-text`, `--sb-border`, `--sb-focus`); forced colours respected.
