import type { ComponentSpec } from "./spec.js";

export const attachmentStatuses = ["ready", "uploading", "error"] as const;
export type AttachmentStatus = (typeof attachmentStatuses)[number];

/** Human file size: 0 B, 512 B, 1.5 KB, 2.3 MB (1024-based, one decimal). */
export function formatFileSize(bytes: number | undefined | null): string | undefined {
  if (bytes === undefined || bytes === null || !Number.isFinite(bytes) || bytes < 0) return undefined;
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit += 1; }
  const text = unit === 0 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, "");
  return `${text} ${units[unit]}`;
}

/** Status in words, never colour/icon alone. Progress clamps to 0-100. */
export function attachmentStatusLabel(
  status: AttachmentStatus = "ready", progress?: number,
): string {
  if (status === "uploading") {
    if (progress === undefined || !Number.isFinite(progress)) return "Uploading";
    return `Uploading, ${Math.min(100, Math.max(0, Math.round(progress)))}%`;
  }
  if (status === "error") return "Upload failed";
  return "Ready";
}

/** Metadata line from the parts that exist, e.g. "PDF · 1.5 KB · Ready". */
export function attachmentMetaText(input: {
  mimeType?: string; sizeBytes?: number; status?: AttachmentStatus; progress?: number;
}): string {
  const kind = input.mimeType?.split("/").pop()?.toUpperCase();
  return [kind, formatFileSize(input.sizeBytes),
    attachmentStatusLabel(input.status ?? "ready", input.progress)]
    .filter(Boolean).join(" · ");
}

/** Remove action always names the file it removes. */
export function attachmentRemoveLabel(name: string): string {
  return `Remove attachment ${name}`;
}

export const attachmentSpec: ComponentSpec = {
  name: "attachment",
  states: ["default", "ready", "uploading", "error", "removable", "disabled", "focus-visible"],
  aria: {
    role: "group labelled by the file name; metadata (type, size, status) is plain text, never colour or icon alone",
    "remove action": "a real button labelled \"Remove attachment <file name>\" (removeLabel overrides); icon is aria-hidden",
    "aria-busy": "true while status=uploading, with the percentage in the status text when progress is known",
    error: "status=error shows \"Upload failed\" text with role=alert so the failure is announced",
    link: "href renders the file name as a real link (download when download is set); without href the name is text, never a fake click target",
  },
  keyboard: [
    "Tab reaches the file link (when href is set) and the remove button in DOM order; Enter activates either",
    "Removing is the consumer's state change (onRemove/@remove); move focus to a sensible neighbour after removal",
    "Disabled remove buttons are not focusable and say why nearby (e.g. upload in progress)",
  ],
  agentRules: [
    'Import from the framework package root: import { Attachment, AttachmentList } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "name is required and is the visible file name; pass sizeBytes and mimeType so type/size/status metadata renders as text.",
    "status ready/uploading/error with progress 0-100 while uploading; error text must say what failed and offer retry nearby — never colour alone.",
    "onRemove renders the labelled remove button; omit it for read-only attachments (sent messages) instead of disabling it silently.",
    "Group several files in AttachmentList with a label (e.g. \"Attachments\"); each Attachment keeps its own name and remove label.",
    "React Native: remove is a >=44dp Pressable with the same label; href opens via the app onPress handler, there is no anchor element.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-border, --sb-muted, --sb-danger, --sb-focus); never hard-code colours.",
  ],
};

export function attachmentClassName(status: AttachmentStatus = "ready", extra?: string): string {
  return ["sb-attachment", `sb-attachment--${status}`, extra].filter(Boolean).join(" ");
}
export function attachmentListClassName(extra?: string): string {
  return ["sb-attachment-list", extra].filter(Boolean).join(" ");
}
