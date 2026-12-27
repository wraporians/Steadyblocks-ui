import type { ComponentSpec } from "./spec.js";
import type { BubbleVariant } from "./bubble.js";

export const messageKinds = ["user", "assistant", "system", "tool"] as const;
export type MessageKind = (typeof messageKinds)[number];
export const messageStatuses = ["sending", "sent", "delivered", "read", "failed", "streaming"] as const;
export type MessageStatus = (typeof messageStatuses)[number];

/** Delivery/streaming status in words, never a tick icon or colour alone. */
export function messageStatusLabel(status: MessageStatus): string {
  switch (status) {
    case "sending": return "Sending";
    case "sent": return "Sent";
    case "delivered": return "Delivered";
    case "read": return "Read";
    case "failed": return "Failed to send";
    case "streaming": return "Generating response";
  }
}

/** Bubble variant for a message kind (same vocabulary, kept in sync). */
export function messageBubbleVariant(kind: MessageKind = "assistant"): BubbleVariant {
  return kind;
}

/** Accessible name for the article: author, then time/status when present. */
export function messageAccessibleLabel(input: {
  author: string; time?: string; status?: MessageStatus;
}): string {
  const parts = [`Message from ${input.author}`];
  if (input.time) parts.push(input.time);
  if (input.status) parts.push(messageStatusLabel(input.status));
  return parts.join(", ");
}

export const messageSpec: ComponentSpec = {
  name: "message",
  states: ["default", "sending", "sent", "delivered", "read", "failed", "streaming"],
  aria: {
    role: "article with an accessible name from author (+ time/status); header shows author text, a <time dateTime> and status text",
    status: "sending/sent/delivered/read/failed/streaming rendered as words; failed uses role=alert, streaming/sending aria-live=polite status text",
    "aria-busy": "true on the article while status is sending or streaming",
    grouping: "grouped consecutive messages may hide repeated author/time visually only via Bubble position — the article name keeps author for assistive tech",
  },
  keyboard: [
    "Message itself is not focusable; actions (retry, copy, react) are real buttons after the content in Tab order",
    "Failed messages keep a labelled retry button next to the failure text, reachable without hover",
  ],
  agentRules: [
    'Import from the framework package root: import { Message, Bubble } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "author is required (person, agent or system name in text); kind user/assistant/system/tool drives alignment via the Bubble inside.",
    "Pass time as display text plus dateTime (ISO) so <time> is machine-readable; never encode time only in a title tooltip.",
    "status sending/sent/delivered/read/failed/streaming is text, not ticks/colour; failed needs a retry action, streaming sets aria-busy.",
    "Compose Bubble, AttachmentList and Trace inside Message children; one Message per message even when bubbles group visually.",
    "React Native: article maps to a View with the same accessible label; time/status are Text; retry is a >=44dp Pressable.",
    "Style only through semantic tokens (--sb-text, --sb-muted, --sb-danger, --sb-accent); never hard-code colours.",
  ],
};

export function messageClassName(kind: MessageKind = "assistant", extra?: string): string {
  return ["sb-message", `sb-message--${kind}`, extra].filter(Boolean).join(" ");
}
