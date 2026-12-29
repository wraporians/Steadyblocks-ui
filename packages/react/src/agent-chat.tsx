import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode, UIEvent } from "react";
import {
  attachmentClassName, attachmentListClassName, attachmentMetaText,
  attachmentRemoveLabel, bubbleClassName, formatTraceDuration,
  messageAccessibleLabel, messageClassName, messageScrollerClassName,
  messageScrollerIsAtBottom, messageScrollerShouldSmoothScroll,
  messageScrollerViewportClassName,
  messageStatusLabel, traceClassName, traceStepClassName,
  traceStepStatusLabel, traceSummary,
  safeHref,
} from "@steadyblocks/core";
import type {
  AttachmentStatus, BubbleAlignment, BubblePosition, BubbleVariant,
  MessageKind, MessageStatus, TraceStepData,
} from "@steadyblocks/core";

function useBaseId(prefix: string, id?: string): string {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
}

/* ------------------------------- Attachment ------------------------------- */

export interface AttachmentProps extends Omit<HTMLAttributes<HTMLDivElement>, "onRemove"> {
  /** Visible file name (required); also labels the group and remove action. */
  name: string;
  sizeBytes?: number;
  mimeType?: string;
  status?: AttachmentStatus;
  /** Upload progress 0-100 while status="uploading". */
  progress?: number;
  /** Renders the name as a real link (e.g. to download/preview the file). */
  href?: string;
  download?: boolean | string;
  /** Renders the labelled remove button; omit for read-only attachments. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  children?: ReactNode;
}
/** File chip: name, type/size/status metadata as text, labelled remove action. */
export const Attachment = forwardRef<HTMLDivElement, AttachmentProps>(function Attachment(
  { name, sizeBytes, mimeType, status = "ready", progress, href, download,
    onRemove, removeLabel, disabled, className, children, ...props }, ref,
) {
  const meta = attachmentMetaText({ mimeType, sizeBytes, status, progress });
  const nameNode = href ? (
    <a className="sb-attachment__name sb-attachment__link" href={safeHref(href)}
      download={download}>{name}</a>
  ) : (
    <span className="sb-attachment__name">{name}</span>
  );
  return (
    <div {...props} ref={ref} role="group" aria-label={`Attachment ${name}`}
      aria-busy={status === "uploading" || undefined}
      data-status={status} className={attachmentClassName(status, className)}>
      <span className="sb-attachment__icon" aria-hidden="true">▤</span>
      <span className="sb-attachment__body">
        {nameNode}
        <span className="sb-attachment__meta"
          role={status === "error" ? "alert" : undefined}>{meta}</span>
        {children}
      </span>
      {onRemove ? (
        <button type="button" className="sb-attachment__remove" disabled={disabled}
          aria-label={removeLabel ?? attachmentRemoveLabel(name)}
          onClick={onRemove}>
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  );
});

export interface AttachmentListProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  children?: ReactNode;
}
/** Labelled group of Attachment chips. */
export const AttachmentList = forwardRef<HTMLDivElement, AttachmentListProps>(
  function AttachmentList({ label = "Attachments", className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref} role="group" aria-label={label}
        className={attachmentListClassName(className)}>{children}</div>
    );
  },
);

/* --------------------------------- Bubble --------------------------------- */

export interface BubbleProps extends HTMLAttributes<HTMLDivElement> {
  variant?: BubbleVariant;
  align?: BubbleAlignment;
  /** Grouping position among consecutive messages from one author. */
  position?: BubblePosition;
  /** Accessible name when the bubble stands alone without a Message. */
  label?: string;
  children?: ReactNode;
}
/** Visual message surface; semantics live on the enclosing Message. */
export const Bubble = forwardRef<HTMLDivElement, BubbleProps>(function Bubble(
  { variant = "assistant", align, position = "single", label, className, children, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} role={label ? "group" : undefined} aria-label={label}
      data-variant={variant} data-position={position}
      className={bubbleClassName(variant, align, position, className)}>{children}</div>
  );
});

/* --------------------------------- Message -------------------------------- */

export interface MessageProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Author name in text (person, agent or system); required. */
  author: string;
  kind?: MessageKind;
  /** Display time text, e.g. "10:42". */
  time?: string;
  /** Machine-readable time for <time dateTime>, e.g. an ISO string. */
  dateTime?: string;
  status?: MessageStatus;
  children?: ReactNode;
}
/** One message: article with author, time and status text around its content. */
export const Message = forwardRef<HTMLElement, MessageProps>(function Message(
  { author, kind = "assistant", time, dateTime, status, className, children, ...props }, ref,
) {
  const busy = status === "sending" || status === "streaming";
  return (
    <article {...props} ref={ref} data-kind={kind} data-status={status}
      aria-label={messageAccessibleLabel({ author, time, status })}
      aria-busy={busy || undefined}
      className={messageClassName(kind, className)}>
      <header className="sb-message__header">
        <span className="sb-message__author">{author}</span>
        {time ? <time className="sb-message__time" dateTime={dateTime}>{time}</time> : null}
        {status ? (
          <span className="sb-message__status" data-status={status}
            role={status === "failed" ? "alert" : busy ? "status" : undefined}>
            {messageStatusLabel(status)}
          </span>
        ) : null}
      </header>
      <div className="sb-message__content">{children}</div>
    </article>
  );
});

/* ----------------------------- MessageScroller ----------------------------- */

export interface MessageScrollerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onScroll"> {
  label?: string;
  maxHeight?: CSSProperties["maxHeight"];
  /** Scroll to the latest message on mount and when children change at bottom. */
  autoScroll?: boolean;
  showScrollButton?: boolean;
  scrollButtonLabel?: string;
  children?: ReactNode;
}
/**
 * Conversation log: role=log (polite live region), keyboard-scrollable,
 * auto-scrolls only while at the bottom, scroll-to-latest button when
 * the reader has scrolled up into history.
 */
export const MessageScroller = forwardRef<HTMLDivElement, MessageScrollerProps>(
  function MessageScroller(
    { label = "Conversation", maxHeight, autoScroll = true,
      showScrollButton = true, scrollButtonLabel = "Scroll to latest message",
      className, style, children, ...props }, ref,
  ) {
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const atBottomRef = useRef(true);
    const [atBottom, setAtBottom] = useState(true);
    const scrollToLatest = (smooth = true) => {
      const el = viewportRef.current;
      if (!el) return;
      const reduced = typeof window !== "undefined"
        && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const motion = el.closest?.("[data-sb-motion]")
        ?.getAttribute("data-sb-motion") as "full" | "reduced" | "none" | null;
      const behavior = messageScrollerShouldSmoothScroll(
        { smooth, motion, prefersReducedMotion: reduced }) ? "smooth" : "auto";
      el.scrollTo({ top: el.scrollHeight, behavior });
      atBottomRef.current = true;
      setAtBottom(true);
    };
    useEffect(() => {
      if (autoScroll && atBottomRef.current) scrollToLatest(false);
      // Children identity changes on append/stream; only follow at the bottom.
    }, [children, autoScroll]);
    const onScroll = (event: UIEvent<HTMLDivElement>) => {
      const el = event.currentTarget;
      const bottom = messageScrollerIsAtBottom(el);
      atBottomRef.current = bottom;
      setAtBottom(bottom);
    };
    return (
      <div {...props} ref={ref} className={messageScrollerClassName(className)}
        data-at-bottom={atBottom} style={{ maxHeight, ...style }}>
        <div ref={viewportRef} role="log" aria-label={label} tabIndex={0}
          className={messageScrollerViewportClassName()}
          style={{ maxHeight }} onScroll={onScroll}>
          {children}
        </div>
        {showScrollButton && !atBottom ? (
          <button type="button" className="sb-message-scroller__latest"
            aria-label={scrollButtonLabel} onClick={() => scrollToLatest()}>
            <span aria-hidden="true">↓</span> Latest
          </button>
        ) : null}
      </div>
    );
  },
);

/* ---------------------------------- Trace ---------------------------------- */

export interface TraceProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  label?: string;
  steps: TraceStepData[];
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (expandedIds: string[]) => void;
}
/** Agent run trace: summary, ordered steps with status/duration, expandable detail. */
export const Trace = forwardRef<HTMLElement, TraceProps>(function Trace(
  { label = "Agent trace", steps, expandedIds, defaultExpandedIds,
    onExpandedChange, id, className, ...props }, ref,
) {
  const baseId = useBaseId("sb-trace", id);
  const [internal, setInternal] = useState<string[]>(defaultExpandedIds ?? []);
  const expanded = expandedIds ?? internal;
  const running = steps.some((step) => step.status === "running");
  const toggle = (stepId: string) => {
    const next = expanded.includes(stepId)
      ? expanded.filter((entry) => entry !== stepId)
      : [...expanded, stepId];
    if (expandedIds === undefined) setInternal(next);
    onExpandedChange?.(next);
  };
  return (
    <section {...props} ref={ref} id={id} aria-label={label}
      aria-busy={running || undefined} className={traceClassName(className)}>
      <p className="sb-trace__summary" aria-live="polite">{traceSummary(steps)}</p>
      <ol className="sb-trace__steps">
        {steps.map((step) => {
          const duration = formatTraceDuration(step.durationMs);
          const isExpanded = expanded.includes(step.id);
          const detailId = `${baseId}-${step.id}-detail`;
          const toggleId = `${baseId}-${step.id}-toggle`;
          return (
            <li key={step.id} data-status={step.status}
              className={traceStepClassName(step.status)}>
              <span className="sb-trace__marker" aria-hidden="true">
                {step.status === "succeeded" ? "✓"
                  : step.status === "failed" ? "!"
                    : step.status === "running" ? "…" : "·"}
              </span>
              <span className="sb-trace__body">
                <span className="sb-trace__label">{step.label}</span>
                <span className="sb-trace__meta">
                  {traceStepStatusLabel(step.status)}
                  {duration ? ` · ${duration}` : ""}
                </span>
                {step.description ? (
                  <span className="sb-trace__description">{step.description}</span>
                ) : null}
                {step.detail ? (
                  <>
                    <button type="button" id={toggleId} className="sb-trace__toggle"
                      aria-expanded={isExpanded} aria-controls={detailId}
                      aria-label={`${isExpanded ? "Hide" : "Show"} details for ${step.label}`}
                      onClick={() => toggle(step.id)}>
                      {isExpanded ? "Hide details" : "Show details"}
                    </button>
                    {isExpanded ? (
                      <div id={detailId} role="group" aria-labelledby={toggleId}
                        className="sb-trace__detail">{step.detail}</div>
                    ) : null}
                  </>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
});

