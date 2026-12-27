import type { ComponentSpec } from "./spec.js";

export const toastVariants = ["info", "success", "warning", "danger"] as const;
export type ToastVariant = (typeof toastVariants)[number];

export const toastPositions = [
  "top-start", "top-end", "bottom-start", "bottom-end",
] as const;
export type ToastPosition = (typeof toastPositions)[number];

export const toastDefaultDuration = 5000;
export const toastDefaultMaxVisible = 3;
export const toastQueueLimit = 10;

export interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  /** ms before auto-dismiss; 0 (or Infinity) stays until dismissed. */
  duration?: number;
  actionLabel?: string;
}

/** Live-region role: urgent variants interrupt, routine ones wait their turn. */
export function toastRole(variant: ToastVariant = "info"): "alert" | "status" {
  return variant === "warning" || variant === "danger" ? "alert" : "status";
}
export function toastLive(variant: ToastVariant = "info"): "assertive" | "polite" {
  return toastRole(variant) === "alert" ? "assertive" : "polite";
}
/** Decorative glyph per variant; title text carries the meaning. */
export function toastIcon(variant: ToastVariant = "info"): string {
  switch (variant) {
    case "success": return "✓";
    case "warning": return "!";
    case "danger": return "×";
    default: return "i";
  }
}
/** Dismiss button label naming the toast it closes. */
export function toastDismissLabel(title: string): string {
  return `Dismiss notification: ${title}`;
}
/**
 * Sanitised auto-dismiss duration: undefined -> 5000, 0/Infinity -> 0
 * (persistent), finite values clamped to 1000..30000, invalid -> 5000.
 */
export function sanitizeToastDuration(duration?: number | null): number {
  if (duration === undefined || duration === null) return toastDefaultDuration;
  if (duration === 0 || duration === Infinity) return 0;
  if (!Number.isFinite(duration) || duration < 0) return toastDefaultDuration;
  return Math.min(30000, Math.max(1000, Math.round(duration)));
}
/** Sanitised visible-toast cap: default 3, clamped to 1..5. */
export function sanitizeToastMaxVisible(max?: number | null): number {
  if (max === undefined || max === null || !Number.isFinite(max)) {
    return toastDefaultMaxVisible;
  }
  return Math.min(5, Math.max(1, Math.round(max)));
}
/**
 * Add a toast to the queue: same id replaces in place (no duplicates),
 * and the total queue is capped (oldest visible toasts are kept, excess
 * new arrivals beyond the limit are dropped rather than flooding).
 */
export function enqueueToast(
  toasts: readonly ToastData[], toast: ToastData, limit: number = toastQueueLimit,
): ToastData[] {
  const existing = toasts.findIndex((entry) => entry.id === toast.id);
  if (existing >= 0) {
    const next = [...toasts];
    next[existing] = toast;
    return next;
  }
  if (toasts.length >= Math.max(1, limit)) return [...toasts];
  return [...toasts, toast];
}
/** Split the queue into the visible window and the queued remainder. */
export function toastQueueState(
  toasts: readonly ToastData[], maxVisible?: number | null,
): { visible: ToastData[]; queued: ToastData[]; queuedCount: number } {
  const max = sanitizeToastMaxVisible(maxVisible);
  return {
    visible: toasts.slice(0, max),
    queued: toasts.slice(max),
    queuedCount: Math.max(0, toasts.length - max),
  };
}

export const toastSpec: ComponentSpec = {
  name: "toast",
  states: ["info", "success", "warning", "danger", "queued", "paused", "persistent"],
  aria: {
    role: "each toast is its own live region: role=status + aria-live=polite for info/success, role=alert + aria-live=assertive for warning/danger, aria-atomic so title+description announce together",
    viewport: "ToastViewport is a labelled region (default \"Notifications\") anchoring the stack (top/bottom + start/end, logical sides flip under rtl); it is not itself a live region, so nothing announces twice",
    title: "title is required visible text naming what happened; description adds detail — never colour or icon alone",
    dismiss: "dismiss is a real button labelled \"Dismiss notification: <title>\"; an optional action button (e.g. Undo) keeps its own label",
    timing: "auto-dismiss after duration (default 5000ms, 0 = persistent) pauses on hover and while focus is inside, then resumes with the remaining time; motion is removed under prefers-reduced-motion",
    queue: "at most maxToasts (default 3, max 5) show at once; extras queue FIFO and only enter the live region when promoted, and the total queue is capped so bursts cannot flood",
  },
  keyboard: [
    "Toasts never steal focus; Tab reaches the action/dismiss buttons in stack order while the toast is present",
    "Focus inside a toast pauses its timer, so keyboard users are never raced; Escape while focus is inside dismisses that toast",
  ],
  agentRules: [
    'Import from the framework package root: import { ToastProvider, useToast } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native"); Toast/ToastViewport compose manual stacks from the same root.',
    "Mount one ToastProvider at the app root (position, maxToasts) and call toast({ title, description, variant, duration, actionLabel, onAction }) from useToast(); dismiss(id) removes one, same id replaces instead of duplicating.",
    "title names what happened in text; variant info/success announce politely, warning/danger assertively — reserve assertive for things that truly interrupt.",
    "duration defaults to 5000ms and pauses on hover/focus; use duration 0 (persistent, dismiss button required) for anything the user must act on, and Alert/Dialog for blocking decisions.",
    "Queue limits are part of the contract: maxToasts visible (default 3), FIFO queue behind them — coalesce bursts into one summary toast instead of firing ten.",
    "React Native: polite/assertive live-region Views, >=44dp dismiss/action Pressables, timer pauses while a control is focused/pressed (no hover on native); viewport anchors with logical start/end.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-border, --sb-success, --sb-warning, --sb-danger, --sb-focus); never hard-code colours.",
  ],
};

export function toastClassName(variant: ToastVariant = "info", extra?: string): string {
  return ["sb-toast", `sb-toast--${variant}`, extra].filter(Boolean).join(" ");
}
export function toastViewportClassName(
  position: ToastPosition = "bottom-end", extra?: string,
): string {
  return ["sb-toast-viewport", `sb-toast-viewport--${position}`, extra]
    .filter(Boolean).join(" ");
}
