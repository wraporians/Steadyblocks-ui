# Attachment

File chip for chat/agent UIs: visible file name, type/size/status metadata as text, and a remove action that names the file. States: default, ready, uploading, error, removable, disabled, focus-visible. Variants (status): `ready` (default), `uploading`, `error`.

```tsx
import { Attachment, AttachmentList } from "@steadyblocks/react"; // or @steadyblocks/vue (@remove, removable), @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/agent-chat.css"; // web only

<AttachmentList label="Attachments">
  <Attachment name="report.pdf" sizeBytes={1536} mimeType="application/pdf"
    href="/files/report.pdf" download onRemove={() => remove("report.pdf")} />
  <Attachment name="uploading.zip" status="uploading" progress={42} />
  <Attachment name="broken.zip" status="error" />
</AttachmentList>
```

- `name` is required: it is the visible file name, the group label (`Attachment report.pdf`) and the remove button label (`Remove attachment report.pdf`; `removeLabel` overrides). The icon is `aria-hidden`.
- Metadata renders as text — `PDF · 1.5 KB · Ready` from `mimeType` + `sizeBytes` (core `formatFileSize`/`attachmentMetaText`) — never icon or colour alone. `uploading` sets `aria-busy` and shows the clamped percentage; `error` shows "Upload failed" with `role="alert"` and needs a retry action nearby.
- `href` renders the name as a real link (`download` passes through); without it the name is plain text, never a fake click target. Omit `onRemove` for read-only attachments (sent messages) instead of disabling it silently; controlled removal is consumer state — move focus to a sensible neighbour after removing.
- Group several files in `AttachmentList` with a `label`; each Attachment keeps its own name/remove label.
- React Native: remove is a ≥44dp Pressable with the same label; `href` is web parity — opening the file is the app `onPress` handler (link role). No CSS; token colours via the provider.
- Semantic tokens only (`--sb-surface-raised`, `--sb-border`, `--sb-muted`, `--sb-danger`, `--sb-focus`); forced colours and reduced motion respected.
