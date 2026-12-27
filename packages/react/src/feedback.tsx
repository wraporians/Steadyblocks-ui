import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId,
  useMemo, useRef, useState,
} from "react";
import type {
  HTMLAttributes, KeyboardEvent, ReactNode,
} from "react";
import {
  directionClassName, emptyActionClassName, emptyClassName, emptyHeadingTag,
  enqueueToast, isRtl, itemClassName, itemGroupClassName, itemKind,
  itemMainClassName, markerClassName, markerIcon, resolveDirection, safeHref,
  sanitizeToastDuration, toastClassName, toastDismissLabel, toastIcon,
  toastLive, toastQueueState, toastRole, toastViewportClassName,
} from "@wrapcraft/core";
import type {
  DirectionValue, EmptyHeadingLevel, EmptyVariant, ItemSize, ItemVariant,
  MarkerSize, MarkerVariant, ToastData, ToastPosition, ToastVariant,
} from "@wrapcraft/core";

/* ---------------------------------- Empty ---------------------------------- */

export interface EmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading text naming the empty state (required). */
  title: string;
  description?: string;
  variant?: EmptyVariant;
  headingLevel?: EmptyHeadingLevel;
  /** Decorative icon/illustration; hidden from assistive tech. */
  icon?: ReactNode;
  /** Recovery action: button (onAction) or link (href). */
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
  /** Extra/alternative actions (real buttons/links). */
  children?: ReactNode;
}
/** Empty state: polite status, real heading, description, recovery action. */
export const Empty = /*#__PURE__*/ forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  { title, description, variant = "default", headingLevel = 2, icon,
    actionLabel, onAction, href, id, className, children, ...props }, ref,
) {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const baseId = id ?? `wc-empty-${generated}`;
  const Heading = emptyHeadingTag(headingLevel);
  const action = actionLabel ? (
    href ? (
      <a className="wc-empty__action-button" href={safeHref(href)}>{actionLabel}</a>
    ) : (
      <button type="button" className="wc-empty__action-button" onClick={onAction}>
        {actionLabel}
      </button>
    )
  ) : null;
  return (
    <div {...props} ref={ref} id={id} role="status"
      aria-labelledby={`${baseId}-title`}
      aria-describedby={description ? `${baseId}-description` : undefined}
      data-variant={variant} className={emptyClassName(variant, className)}>
      {icon ? <span className="wc-empty__icon" aria-hidden="true">{icon}</span> : null}
      <Heading id={`${baseId}-title`} className="wc-empty__title">{title}</Heading>
      {description ? (
        <p id={`${baseId}-description`} className="wc-empty__description">{description}</p>
      ) : null}
      {action || children ? (
        <div className={emptyActionClassName()}>{action}{children}</div>
      ) : null}
    </div>
  );
});

export interface EmptyActionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
/** Action row for composing Empty recovery actions. */
export const EmptyAction = /*#__PURE__*/ forwardRef<HTMLDivElement, EmptyActionProps>(
  function EmptyAction({ className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={emptyActionClassName(className)}>
        {children}
      </div>
    );
  },
);

/* ----------------------------------- Item ----------------------------------- */

export interface ItemGroupProps extends HTMLAttributes<HTMLUListElement> {
  /** Names the collection for assistive tech when context is not obvious. */
  label?: string;
  children?: ReactNode;
}
/** Real list (ul) of Item rows. */
export const ItemGroup = /*#__PURE__*/ forwardRef<HTMLUListElement, ItemGroupProps>(
  function ItemGroup({ label, className, children, ...props }, ref) {
    return (
      <ul {...props} ref={ref} aria-label={label}
        className={itemGroupClassName(className)}>{children}</ul>
    );
  },
);

export interface ItemProps extends Omit<HTMLAttributes<HTMLLIElement>, "title" | "onClick"> {
  title?: string;
  description?: string;
  /** Supporting text (date, size, status words). */
  meta?: string;
  /** Decorative leading media (icon/avatar); hidden unless labelled inside. */
  media?: ReactNode;
  variant?: ItemVariant;
  size?: ItemSize;
  /** Navigation: main content becomes a real link. */
  href?: string;
  /** Action: main content becomes a real button. Never combine with href. */
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  /** Secondary actions, rendered outside the main link/button. */
  actions?: ReactNode;
  children?: ReactNode;
}
/**
 * List row: static by default, a real link with href, a real button with
 * onClick. Selected carries a text cue, never colour alone.
 */
export const Item = /*#__PURE__*/ forwardRef<HTMLLIElement, ItemProps>(function Item(
  { title, description, meta, media, variant = "default", size = "md", href,
    onClick, selected, disabled, actions, className, children, ...props }, ref,
) {
  const kind = itemKind(href, Boolean(onClick));
  const body = (
    <>
      {media ? <span className="wc-item__media" aria-hidden="true">{media}</span> : null}
      <span className="wc-item__content">
        {title ? <span className="wc-item__title">{title}</span> : null}
        {description ? <span className="wc-item__description">{description}</span> : null}
        {meta ? <span className="wc-item__meta">{meta}</span> : null}
        {selected ? <span className="wc-item__selected">✓ Selected</span> : null}
        {children}
      </span>
    </>
  );
  const main = kind === "link" ? (
    <a className={itemMainClassName(kind)} href={disabled ? undefined : safeHref(href)}
      aria-disabled={disabled || undefined}
      aria-current={selected ? "true" : undefined}>{body}</a>
  ) : kind === "button" ? (
    <button type="button" className={itemMainClassName(kind)} disabled={disabled}
      aria-pressed={selected === undefined ? undefined : selected}
      onClick={onClick}>{body}</button>
  ) : (
    <div className={itemMainClassName(kind)}>{body}</div>
  );
  return (
    <li {...props} ref={ref} data-variant={variant} data-size={size}
      data-selected={selected || undefined} data-disabled={disabled || undefined}
      className={itemClassName(variant, size, className)}>
      <div className="wc-item__row">
        {main}
        {actions ? <div className="wc-item__actions">{actions}</div> : null}
      </div>
    </li>
  );
});

function itemPart(className: string) {
  return forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
    function ItemPart({ className: extra, children, ...props }, ref) {
      return (
        <span {...props} ref={ref}
          className={[className, extra].filter(Boolean).join(" ")}>{children}</span>
      );
    },
  );
}
export const ItemMedia = itemPart("wc-item__media");
export const ItemContent = itemPart("wc-item__content");
export const ItemTitle = itemPart("wc-item__title");
export const ItemDescription = itemPart("wc-item__description");
export const ItemActions = /*#__PURE__*/ forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function ItemActions({ className, children, ...props }, ref) {
    return (
      <div {...props} ref={ref}
        className={["wc-item__actions", className].filter(Boolean).join(" ")}>
        {children}
      </div>
    );
  },
);

/* ---------------------------------- Marker ---------------------------------- */

export interface MarkerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Visible state text (required unless string children are passed). */
  label?: string;
  variant?: MarkerVariant;
  size?: MarkerSize;
  children?: ReactNode;
}
/** Inline state marker: label text always visible, glyph decorative. */
export const Marker = /*#__PURE__*/ forwardRef<HTMLSpanElement, MarkerProps>(function Marker(
  { label, variant = "default", size = "md", className, children, ...props }, ref,
) {
  return (
    <span {...props} ref={ref} data-variant={variant}
      className={markerClassName(variant, size, className)}>
      <span className="wc-marker__icon" aria-hidden="true">{markerIcon(variant)}</span>
      <span className="wc-marker__label">{label ?? children}</span>
    </span>
  );
});

/* --------------------------------- Direction --------------------------------- */

export interface DirectionContextValue { dir: DirectionValue; isRTL: boolean }
const DirectionContext = /*#__PURE__*/ createContext<DirectionContextValue>({
  dir: "ltr", isRTL: false,
});

export interface DirectionProviderProps extends HTMLAttributes<HTMLDivElement> {
  dir?: DirectionValue;
  children?: ReactNode;
}
/** Sets dir on its subtree and publishes it via useDirection(). */
export const DirectionProvider = /*#__PURE__*/ forwardRef<HTMLDivElement, DirectionProviderProps>(
  function DirectionProvider({ dir = "ltr", className, children, ...props }, ref) {
    const resolved = resolveDirection(dir);
    const value = useMemo<DirectionContextValue>(
      () => ({ dir: resolved, isRTL: isRtl(resolved) }), [resolved],
    );
    return (
      <DirectionContext.Provider value={value}>
        <div {...props} ref={ref} dir={resolved} data-direction={resolved}
          className={directionClassName(resolved, className)}>{children}</div>
      </DirectionContext.Provider>
    );
  },
);
/** Alias of DirectionProvider. */
export const Direction = DirectionProvider;

export function useDirection(): DirectionContextValue {
  return useContext(DirectionContext);
}

/* ----------------------------------- Toast ----------------------------------- */

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur"> {
  title: string;
  description?: string;
  variant?: ToastVariant;
  /** ms before auto-dismiss; 0 stays until dismissed. Default 5000. */
  duration?: number;
  dismissLabel?: string;
  onDismiss?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}
/**
 * One toast live region. Timer pauses on hover/focus and resumes with the
 * remaining time; Escape while focus is inside dismisses.
 */
export const Toast = /*#__PURE__*/ forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { title, description, variant = "info", duration, dismissLabel, onDismiss,
    actionLabel, onAction, className, children, ...props }, ref,
) {
  const total = sanitizeToastDuration(duration);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(total);
  const startedRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const hoverRef = useRef(false);
  const focusRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
    startedRef.current = null;
  }, []);
  const startTimer = useCallback(() => {
    clearTimer();
    if (total === 0 || remainingRef.current <= 0) return;
    startedRef.current = Date.now();
    timerRef.current = setTimeout(() => dismissRef.current?.(), remainingRef.current);
  }, [clearTimer, total]);
  const pause = useCallback(() => {
    if (startedRef.current !== null) {
      remainingRef.current = Math.max(
        0, remainingRef.current - (Date.now() - startedRef.current),
      );
    }
    clearTimer();
    setPaused(true);
  }, [clearTimer]);
  const resume = useCallback(() => {
    if (hoverRef.current || focusRef.current) return;
    setPaused(false);
    startTimer();
  }, [startTimer]);

  useEffect(() => {
    remainingRef.current = total;
    startTimer();
    return clearTimer;
  }, [total, startTimer, clearTimer]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onDismiss?.();
    }
  };
  return (
    <div {...props} ref={ref} role={toastRole(variant)}
      aria-live={toastLive(variant)} aria-atomic="true"
      data-variant={variant} data-paused={paused || undefined}
      data-persistent={total === 0 || undefined}
      className={toastClassName(variant, className)}
      onMouseEnter={() => { hoverRef.current = true; pause(); }}
      onMouseLeave={() => { hoverRef.current = false; resume(); }}
      onFocus={() => { focusRef.current = true; pause(); }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          focusRef.current = false;
          resume();
        }
      }}
      onKeyDown={onKeyDown}>
      <span className="wc-toast__icon" aria-hidden="true">{toastIcon(variant)}</span>
      <span className="wc-toast__body">
        <span className="wc-toast__title">{title}</span>
        {description ? <span className="wc-toast__description">{description}</span> : null}
        {children}
        {actionLabel ? (
          <button type="button" className="wc-toast__action" onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </span>
      {onDismiss ? (
        <button type="button" className="wc-toast__dismiss"
          aria-label={dismissLabel ?? toastDismissLabel(title)} onClick={onDismiss}>
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  );
});

export interface ToastViewportProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  position?: ToastPosition;
  children?: ReactNode;
}
/** Anchored stack region for toasts; not itself a live region. */
export const ToastViewport = /*#__PURE__*/ forwardRef<HTMLDivElement, ToastViewportProps>(
  function ToastViewport(
    { label = "Notifications", position = "bottom-end", className, children, ...props },
    ref,
  ) {
    return (
      <div {...props} ref={ref} role="region" aria-label={label}
        data-position={position}
        className={toastViewportClassName(position, className)}>{children}</div>
    );
  },
);

export interface ToastInput extends Omit<ToastData, "id"> {
  id?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}
export interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  toasts: ToastData[];
  queuedCount: number;
}
const ToastContext = /*#__PURE__*/ createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  position?: ToastPosition;
  /** Visible cap (default 3, max 5); extras queue FIFO. */
  maxToasts?: number;
  label?: string;
  children?: ReactNode;
}
/** App-root toast queue: useToast().toast(...) from anywhere below. */
export function ToastProvider({
  position = "bottom-end", maxToasts, label = "Notifications", children,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const callbacksRef = useRef(new Map<string, { onAction?: () => void; onDismiss?: () => void }>());
  const counterRef = useRef(0);
  const dismiss = useCallback((id: string) => {
    callbacksRef.current.get(id)?.onDismiss?.();
    callbacksRef.current.delete(id);
    setToasts((current) => current.filter((entry) => entry.id !== id));
  }, []);
  const toast = useCallback((input: ToastInput): string => {
    counterRef.current += 1;
    const id = input.id ?? `wc-toast-${counterRef.current}`;
    const { onAction, onDismiss, ...data } = input;
    callbacksRef.current.set(id, { onAction, onDismiss });
    setToasts((current) => enqueueToast(current, { ...data, id }));
    return id;
  }, []);
  const { visible, queuedCount } = toastQueueState(toasts, maxToasts);
  const value = useMemo<ToastContextValue>(
    () => ({ toast, dismiss, toasts, queuedCount }),
    [toast, dismiss, toasts, queuedCount],
  );
  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport label={label} position={position}
        data-queued-count={queuedCount}>
        {visible.map((entry) => (
          <Toast key={entry.id} title={entry.title}
            description={entry.description} variant={entry.variant}
            duration={entry.duration} actionLabel={entry.actionLabel}
            onAction={() => callbacksRef.current.get(entry.id)?.onAction?.()}
            onDismiss={() => dismiss(entry.id)} />
        ))}
      </ToastViewport>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>.");
  return ctx;
}

