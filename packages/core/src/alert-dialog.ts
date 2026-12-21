import type { ComponentSpec } from "./spec.js";

export const alertDialogSizes = ["sm", "md", "lg"] as const;
export type AlertDialogSize = (typeof alertDialogSizes)[number];
export const alertDialogVariants = ["default", "destructive"] as const;
export type AlertDialogVariant = (typeof alertDialogVariants)[number];

const genericConfirmLabels = ["ok", "yes", "confirm", "continue", "submit"];

/**
 * Copy issues for an alert dialog: title and description are required, and
 * the confirm button must name the action ("Delete project"), never a
 * generic "OK"/"Yes" — especially for destructive actions.
 */
export function alertDialogIssues(input: {
  title?: string; description?: string; confirmLabel?: string; cancelLabel?: string;
}): string[] {
  const issues: string[] = [];
  if (!input.title?.trim()) issues.push("AlertDialog requires a title naming the decision.");
  if (!input.description?.trim()) {
    issues.push("AlertDialog requires a description explaining the consequence.");
  }
  const confirm = input.confirmLabel?.trim() ?? "";
  if (!confirm) issues.push("AlertDialog requires a confirmLabel naming the action.");
  else if (genericConfirmLabels.includes(confirm.toLowerCase())) {
    issues.push(`Confirm label "${confirm}" is generic; name the action, e.g. "Delete project".`);
  }
  if (input.cancelLabel !== undefined && !input.cancelLabel.trim()) {
    issues.push("Cancel label must not be blank; the safe choice needs a name.");
  }
  return issues;
}

export const alertDialogSpec: ComponentSpec = {
  name: "alert-dialog",
  states: ["closed", "open", "destructive", "focus-visible"],
  aria: {
    role: "alertdialog (native <dialog> with showModal on web, Modal on React Native)",
    "aria-modal": "true while open on web; accessibilityViewIsModal on React Native",
    "aria-labelledby": "id of the required title",
    "aria-describedby": "id of the required description stating the consequence",
    confirm: "confirm button names the action explicitly, never \"OK\"; destructive variant is danger styling plus explicit wording, never colour alone",
  },
  keyboard: [
    "Focus moves to the cancel button on open (the safe choice), Tab/Shift+Tab cycle inside",
    "Escape cancels: closes without confirming and returns focus to the opener",
    "Backdrop click does not dismiss; the user must choose cancel or confirm",
    "Focus returns to the element that opened the alert dialog on close",
  ],
  agentRules: [
    'Import from the framework package root: import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Title and description are both required: the title names the decision, the description states the consequence (what is lost, whether it can be undone).",
    "Confirm label names the action (\"Delete project\"), never \"OK\"/\"Yes\"; destructive actions use variant=\"destructive\" plus that explicit wording.",
    "Control with open/onOpenChange (React, React Native) or v-model:open (Vue), or defaultOpen uncontrolled; confirm fires onConfirm, cancel/Escape fires onCancel.",
    "Use only for decisions that must interrupt; prefer inline undo for reversible actions. Never stack a second modal over it.",
    "React Native renders a native Modal (AlertDialog is in the RN adapter; plain Dialog is not yet). Style only through semantic tokens; never hard-code colours.",
  ],
};

export function alertDialogClassName(extra?: string): string {
  return ["wc-alert-dialog", extra].filter(Boolean).join(" ");
}
export function alertDialogTriggerClassName(extra?: string): string {
  return ["wc-alert-dialog__trigger", extra].filter(Boolean).join(" ");
}
export function alertDialogContentClassName(
  size: AlertDialogSize = "md", variant: AlertDialogVariant = "default", extra?: string,
): string {
  return ["wc-alert-dialog__content", `wc-alert-dialog__content--${size}`,
    variant === "destructive" ? "wc-alert-dialog__content--destructive" : undefined, extra]
    .filter(Boolean).join(" ");
}
export function alertDialogTitleClassName(extra?: string): string {
  return ["wc-alert-dialog__title", extra].filter(Boolean).join(" ");
}
export function alertDialogDescriptionClassName(extra?: string): string {
  return ["wc-alert-dialog__description", extra].filter(Boolean).join(" ");
}
export function alertDialogFooterClassName(extra?: string): string {
  return ["wc-alert-dialog__footer", extra].filter(Boolean).join(" ");
}
export function alertDialogCancelClassName(extra?: string): string {
  return ["wc-alert-dialog__cancel", extra].filter(Boolean).join(" ");
}
export function alertDialogActionClassName(
  variant: AlertDialogVariant = "default", extra?: string,
): string {
  return ["wc-alert-dialog__action",
    variant === "destructive" ? "wc-alert-dialog__action--destructive" : undefined, extra]
    .filter(Boolean).join(" ");
}
