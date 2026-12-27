# AlertDialog

Modal decision dialog on the native `<dialog>` element (`showModal`) on web and a native `Modal` on React Native: it must be answered, so the backdrop does not dismiss it. States: closed, open, destructive, focus-visible. Variants: `default`, `destructive`. Sizes: `sm`, `md`, `lg` (default).

```tsx
import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@steadyblocks/react"; // or @steadyblocks/vue (v-model:open, @confirm/@cancel), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/navigation.css"; // web only

<AlertDialog>
  <AlertDialogTrigger>Delete project</AlertDialogTrigger>
  <AlertDialogContent
    title="Delete this project?"
    description="This permanently deletes the project, its files and its history. This cannot be undone."
    confirmLabel="Delete project"
    variant="destructive"
    onConfirm={remove}
    onCancel={keep}
  />
</AlertDialog>
```

- Title and description are both required: the title names the decision (`aria-labelledby`), the description states the consequence (`aria-describedby`). `role="alertdialog"` with `aria-modal` while open.
- The confirm button names the action ("Delete project"), never "OK"/"Yes". Destructive actions use `variant="destructive"` plus that explicit wording — never colour alone. The core `alertDialogIssues` helper flags generic confirm labels.
- Focus moves to the cancel button on open (the safe choice); Tab/Shift+Tab cycle inside; Escape cancels; focus returns to the opener. Backdrop clicks do not dismiss.
- Controlled (`open`/`onOpenChange`, Vue `v-model:open`) or uncontrolled (`defaultOpen`). Confirm fires `onConfirm` (Vue `@confirm`), cancel/Escape fires `onCancel` (Vue `@cancel`), then the dialog closes.
- Use only for decisions that must interrupt; prefer inline undo for reversible actions, and never stack a second modal over it.
- React Native: AlertDialog **is** in the RN adapter (native `Modal`, `accessibilityViewIsModal`, Android back cancels, ≥44dp cancel/confirm). Plain Dialog is in React Native too (native `Modal`, same controlled API as web).
- Semantic tokens only (`--sb-surface-raised`, `--sb-text`, `--sb-danger`, `--sb-focus`); forced colours and reduced motion respected.
