import type { ComponentSpec } from "./spec.js";

export interface MessageScrollerMetrics {
  scrollTop: number; clientHeight: number; scrollHeight: number;
}

/** True when the viewport is at (or within threshold px of) the latest message. */
export function messageScrollerIsAtBottom(
  metrics: MessageScrollerMetrics, threshold = 48,
): boolean {
  return metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight <= threshold;
}

export type MessageScrollerMotion = "full" | "reduced" | "none";
/**
 * Smooth scrolling only when requested, the motion axis allows it
 * (full only — reduced/none jump), and the OS does not prefer reduced
 * motion. Shared by React/Vue (data-sb-motion + matchMedia) and React
 * Native (provider comfort.motion + AccessibilityInfo).
 */
export function messageScrollerShouldSmoothScroll(options: {
  smooth?: boolean;
  motion?: MessageScrollerMotion | null;
  prefersReducedMotion?: boolean;
}): boolean {
  return options.smooth !== false
    && (options.motion ?? "full") === "full"
    && !options.prefersReducedMotion;
}

/** Distance from the bottom in px, clamped at 0 (for new-message badges). */
export function messageScrollerDistanceFromBottom(metrics: MessageScrollerMetrics): number {
  return Math.max(0, metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight);
}

export const messageScrollerSpec: ComponentSpec = {
  name: "message-scroller",
  states: ["default", "at-bottom", "scrolled-up", "focus-visible"],
  aria: {
    role: "log with an aria-label (default \"Conversation\"); role=log is an implicit polite live region so appended messages are announced",
    "aria-live": "polite via role=log; do not add aria-atomic — only the appended message should announce, not the whole history",
    "scroll-to-latest": "a real button labelled \"Scroll to latest message\" appears when scrolled up; activating it scrolls to the end and it disappears at the bottom",
    focus: "viewport is tabIndex 0 so keyboard users can scroll history; new messages never steal focus or yank a reader who scrolled up",
  },
  keyboard: [
    "Tab reaches the log viewport; ArrowUp/ArrowDown, PageUp/PageDown, Home/End scroll natively",
    "Tab then reaches the scroll-to-latest button when visible; Enter/Space jumps to the newest message",
    "Auto-scroll only when already at the bottom; reading history is never interrupted by incoming messages",
  ],
  agentRules: [
    'Import from the framework package root: import { MessageScroller, Message, Bubble } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "label names the conversation (default \"Conversation\"); set maxHeight so the log actually scrolls instead of growing the page.",
    "Children are Message articles in chronological order; append new messages at the end so the log live region announces them.",
    "Keep the scroll-to-latest button (showScrollButton) — it is how keyboard and touch users return after reading history.",
    "Streaming tokens update inside the last Message; do not append a new log entry per token or screen readers will chatter.",
    "React Native: ScrollView with accessibilityLiveRegion polite and a >=44dp scroll-to-latest Pressable; same at-bottom rule via onScroll metrics.",
    "Style only through semantic tokens (--sb-surface, --sb-border, --sb-accent, --sb-on-accent, --sb-focus); never hard-code colours.",
  ],
};

export function messageScrollerClassName(extra?: string): string {
  return ["sb-message-scroller", extra].filter(Boolean).join(" ");
}
export function messageScrollerViewportClassName(extra?: string): string {
  return ["sb-message-scroller__viewport", extra].filter(Boolean).join(" ");
}
