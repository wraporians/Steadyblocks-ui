import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, FocusEvent, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react";
import {
  drawerClassName, drawerContentClassName, drawerHandleClassName, drawerTriggerClassName,
  focusableSelector, hoverCardClassName, hoverCardCloseDelay, hoverCardContentClassName,
  hoverCardOpenDelay, hoverCardTriggerClassName, isOverlayDismissKey, overlayDelay,
  popoverClassName, popoverContentClassName, popoverTriggerClassName, safeHref,
  safeTargetRel, sheetClassName,
  sheetContentClassName, sheetTriggerClassName, tooltipClassName, tooltipCloseDelay,
  tooltipContentClassName, tooltipOpenDelay, tooltipTriggerClassName, trapTabTarget,
} from "@wrapcraft/core";
import type { DrawerSide, OverlayAlign, OverlaySide, SheetSide } from "@wrapcraft/core";

function useBaseId(prefix: string, id?: string): string {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
}

interface OverlayContextValue {
  open: boolean;
  disabled?: boolean;
  side: OverlaySide;
  align: OverlayAlign;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
  registerTrigger: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
  suppressFocusOpen: () => void;
  consumeSuppressFocusOpen: () => boolean;
}

function useOverlayState(opts: {
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
  disabled?: boolean; openDelay?: number; closeDelay?: number;
}) {
  const [internal, setInternal] = useState(Boolean(opts.defaultOpen));
  const isOpen = opts.open ?? internal;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const triggerRef = useRef<HTMLElement | null>(null);
  const suppressFocusOpenRef = useRef(false);
  const cancelTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => cancelTimers, []);
  const setOpen = (next: boolean) => {
    if (opts.disabled && next) return;
    cancelTimers();
    if (opts.open === undefined) setInternal(next);
    opts.onOpenChange?.(next);
  };
  const schedule = (next: boolean, delay: number) => {
    cancelTimers();
    if (delay <= 0) { setOpen(next); return; }
    timers.current.push(setTimeout(() => setOpen(next), delay));
  };
  return {
    isOpen, setOpen, triggerRef, cancelTimers,
    toggle: () => setOpen(!isOpen),
    scheduleOpen: () => schedule(true, overlayDelay(opts.openDelay, 0)),
    scheduleClose: () => schedule(false, overlayDelay(opts.closeDelay, 0)),
    registerTrigger: (el: HTMLElement | null) => { triggerRef.current = el; },
    focusTrigger: () => triggerRef.current?.focus(),
    suppressFocusOpen: () => { suppressFocusOpenRef.current = true; },
    consumeSuppressFocusOpen: () => {
      const value = suppressFocusOpenRef.current;
      suppressFocusOpenRef.current = false;
      return value;
    },
  };
}

function contextValue(
  state: ReturnType<typeof useOverlayState>, baseId: string,
  side: OverlaySide, align: OverlayAlign, disabled?: boolean,
): OverlayContextValue {
  return {
    open: state.isOpen, disabled, side, align,
    triggerId: `${baseId}-trigger`, contentId: `${baseId}-content`,
    setOpen: state.setOpen, toggle: state.toggle,
    scheduleOpen: state.scheduleOpen, scheduleClose: state.scheduleClose,
    cancelTimers: state.cancelTimers, registerTrigger: state.registerTrigger,
    focusTrigger: state.focusTrigger,
    suppressFocusOpen: state.suppressFocusOpen,
    consumeSuppressFocusOpen: state.consumeSuppressFocusOpen,
  };
}

/** Escape closes and returns focus; used by every non-modal overlay root. */
function escapeHandler(ctx: OverlayContextValue | null, onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (ctx?.open && isOverlayDismissKey(event.key)) {
      event.preventDefault();
      // Returning focus to the trigger must not re-open hover/focus overlays:
      // the focus event fires synchronously inside focusTrigger().
      ctx.suppressFocusOpen();
      ctx.setOpen(false);
      ctx.focusTrigger();
      ctx.consumeSuppressFocusOpen();
    }
  };
}

/* --------------------------------- Popover -------------------------------- */

const PopoverContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: OverlaySide;
  align?: OverlayAlign;
  disabled?: boolean;
  children?: ReactNode;
}
/** Non-modal anchored panel: trigger toggles, Escape/outside pointer closes, focus returns to the trigger. */
export function Popover({
  open, defaultOpen, onOpenChange, side = "bottom", align = "center", disabled,
  id, className, children, onKeyDown, ...props
}: PopoverProps) {
  const baseId = useBaseId("wc-popover", id);
  const state = useOverlayState({ open, defaultOpen, onOpenChange, disabled });
  const rootRef = useRef<HTMLDivElement | null>(null);
  const ctx = contextValue(state, baseId, side, align, disabled);

  useEffect(() => {
    if (!state.isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        if (rootRef.current.contains(document.activeElement)) state.focusTrigger();
        state.setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // setOpen identity changes per render; isOpen is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isOpen]);

  return (
    <PopoverContext.Provider value={ctx}>
      <div {...props} ref={rootRef} id={id} className={popoverClassName(className)}
        data-state={state.isOpen ? "open" : "closed"} data-side={side}
        onKeyDown={escapeHandler(ctx, onKeyDown)}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export interface PopoverTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const PopoverTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, PopoverTriggerProps>(function PopoverTrigger(
  { className, disabled, onClick, children, ...props }, ref,
) {
  const ctx = useContext(PopoverContext);
  const triggerDisabled = disabled ?? ctx?.disabled;
  return (
    <button {...props} type="button" id={ctx?.triggerId}
      ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
      className={popoverTriggerClassName(className)}
      aria-haspopup="dialog" aria-expanded={ctx?.open ?? false} aria-controls={ctx?.contentId}
      disabled={triggerDisabled}
      onClick={(event) => { if (!triggerDisabled) ctx?.toggle(); onClick?.(event); }}>
      {children}
    </button>
  );
});

export interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const PopoverContent = /*#__PURE__*/ forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { className, children, ...props }, ref,
) {
  const ctx = useContext(PopoverContext);
  return (
    <div {...props} ref={ref} id={ctx?.contentId} role="dialog"
      aria-labelledby={props["aria-label"] ? undefined : ctx?.triggerId}
      hidden={!ctx?.open} data-state={ctx?.open ? "open" : "closed"} data-side={ctx?.side}
      className={popoverContentClassName(ctx?.side, ctx?.align, className)}>
      {children}
    </div>
  );
});

export interface PopoverCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const PopoverClose = /*#__PURE__*/ forwardRef<HTMLButtonElement, PopoverCloseProps>(function PopoverClose(
  { className, onClick, children, ...props }, ref,
) {
  const ctx = useContext(PopoverContext);
  return (
    <button {...props} ref={ref} type="button" className={popoverTriggerClassName(className)}
      onClick={(event) => { ctx?.setOpen(false); ctx?.focusTrigger(); onClick?.(event); }}>
      {children}
    </button>
  );
});

/* --------------------------------- Tooltip -------------------------------- */

const TooltipContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: OverlaySide;
  align?: OverlayAlign;
  /** Hover/focus delay before showing. Default 400ms. */
  openDelay?: number;
  /** Delay before hiding after leave/blur. Default 0ms. */
  closeDelay?: number;
  disabled?: boolean;
  children?: ReactNode;
}
/** Short non-interactive hint on hover and keyboard focus; Escape hides it in place. */
export function Tooltip({
  open, defaultOpen, onOpenChange, side = "top", align = "center",
  openDelay = tooltipOpenDelay, closeDelay = tooltipCloseDelay, disabled,
  id, className, children, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props
}: TooltipProps) {
  const baseId = useBaseId("wc-tooltip", id);
  const state = useOverlayState({ open, defaultOpen, onOpenChange, disabled, openDelay, closeDelay });
  const ctx = contextValue(state, baseId, side, align, disabled);
  return (
    <TooltipContext.Provider value={ctx}>
      <div {...props} id={id} className={tooltipClassName(className)}
        data-state={state.isOpen ? "open" : "closed"} data-side={side}
        onKeyDown={escapeHandler(ctx, onKeyDown)}
        onMouseEnter={(e) => { if (!disabled) state.scheduleOpen(); onMouseEnter?.(e); }}
        onMouseLeave={(e) => {
          // Pointer leaving must not hide the tooltip from a keyboard user
          // whose focus is still on the trigger.
          if (!e.currentTarget.contains(document.activeElement)) state.scheduleClose();
          onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          if (!disabled && !ctx.consumeSuppressFocusOpen()) state.scheduleOpen();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) state.scheduleClose();
          onBlur?.(e);
        }}>
        {children}
      </div>
    </TooltipContext.Provider>
  );
}

export interface TooltipTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const TooltipTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, TooltipTriggerProps>(function TooltipTrigger(
  { className, disabled, children, ...props }, ref,
) {
  const ctx = useContext(TooltipContext);
  const triggerDisabled = disabled ?? ctx?.disabled;
  return (
    <button {...props} type="button" id={ctx?.triggerId}
      ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
      className={tooltipTriggerClassName(className)}
      aria-describedby={ctx?.open ? ctx.contentId : undefined} disabled={triggerDisabled}>
      {children}
    </button>
  );
});

export interface TooltipContentProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
/** Plain text only — never put links, buttons or form controls in a tooltip. */
export const TooltipContent = /*#__PURE__*/ forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent(
  { className, children, ...props }, ref,
) {
  const ctx = useContext(TooltipContext);
  return (
    <div {...props} ref={ref} id={ctx?.contentId} role="tooltip"
      hidden={!ctx?.open} data-state={ctx?.open ? "open" : "closed"} data-side={ctx?.side}
      className={tooltipContentClassName(ctx?.side, ctx?.align, className)}>
      {children}
    </div>
  );
});

/* -------------------------------- HoverCard ------------------------------- */

const HoverCardContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);

export interface HoverCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: OverlaySide;
  align?: OverlayAlign;
  /** Hover/focus delay before opening. Default 700ms. */
  openDelay?: number;
  /** Delay before closing after leaving trigger and card. Default 300ms. */
  closeDelay?: number;
  children?: ReactNode;
}
/** Rich preview of a linked thing on hover/focus; the trigger works without it. */
export function HoverCard({
  open, defaultOpen, onOpenChange, side = "bottom", align = "center",
  openDelay = hoverCardOpenDelay, closeDelay = hoverCardCloseDelay,
  id, className, children, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props
}: HoverCardProps) {
  const baseId = useBaseId("wc-hover-card", id);
  const state = useOverlayState({ open, defaultOpen, onOpenChange, openDelay, closeDelay });
  const ctx = contextValue(state, baseId, side, align);
  const blurOutside = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) state.scheduleClose();
  };
  return (
    <HoverCardContext.Provider value={ctx}>
      <div {...props} id={id} className={hoverCardClassName(className)}
        data-state={state.isOpen ? "open" : "closed"} data-side={side}
        onKeyDown={escapeHandler(ctx, onKeyDown)}
        onMouseEnter={(e) => { state.scheduleOpen(); onMouseEnter?.(e); }}
        onMouseLeave={(e) => {
          if (!e.currentTarget.contains(document.activeElement)) state.scheduleClose();
          onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          if (!ctx.consumeSuppressFocusOpen()) state.scheduleOpen();
          onFocus?.(e);
        }}
        onBlur={(e) => { blurOutside(e); onBlur?.(e); }}>
        {children}
      </div>
    </HoverCardContext.Provider>
  );
}

export interface HoverCardTriggerProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** With href the trigger is a real link; without it, a native button. */
  href?: string;
  children?: ReactNode;
}
export const HoverCardTrigger = /*#__PURE__*/ forwardRef<HTMLElement, HoverCardTriggerProps>(function HoverCardTrigger(
  { href, className, onClick, children, target, rel, ...props }, ref,
) {
  const ctx = useContext(HoverCardContext);
  const common = {
    id: ctx?.triggerId,
    className: hoverCardTriggerClassName(className),
    "aria-expanded": ctx?.open ?? false,
    "aria-controls": ctx?.contentId,
  };
  const register = (el: HTMLElement | null) => {
    ctx?.registerTrigger(el);
    if (typeof ref === "function") (ref as (e: HTMLElement | null) => void)(el);
    else if (ref) (ref as { current: HTMLElement | null }).current = el;
  };
  if (href) {
    return (
      <a {...props} {...common} ref={register as never} href={safeHref(href)}
        target={target} rel={safeTargetRel(target, rel)} onClick={onClick as never}>
        {children}
      </a>
    );
  }
  return (
    <button {...(props as ButtonHTMLAttributes<HTMLButtonElement>)} {...common}
      ref={register as never} type="button" onClick={onClick as never}>
      {children}
    </button>
  );
});

export interface HoverCardContentProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const HoverCardContent = /*#__PURE__*/ forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent(
  { className, children, ...props }, ref,
) {
  const ctx = useContext(HoverCardContext);
  return (
    <div {...props} ref={ref} id={ctx?.contentId} role="dialog"
      aria-labelledby={props["aria-label"] ? undefined : ctx?.triggerId}
      hidden={!ctx?.open} data-state={ctx?.open ? "open" : "closed"} data-side={ctx?.side}
      className={hoverCardContentClassName(ctx?.side, ctx?.align, className)}>
      {children}
    </div>
  );
});

/* ------------------------------ Sheet / Drawer ---------------------------- */

interface ModalContextValue extends OverlayContextValue { side: OverlaySide }
const SheetContext = /*#__PURE__*/ createContext<ModalContextValue | null>(null);
const DrawerContext = /*#__PURE__*/ createContext<ModalContextValue | null>(null);

export interface SheetProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Edge the panel anchors to. Default "right". */
  side?: SheetSide;
  disabled?: boolean;
  children?: ReactNode;
}
export function Sheet({
  open, defaultOpen, onOpenChange, side = "right", disabled, id, className, children, ...props
}: SheetProps) {
  const baseId = useBaseId("wc-sheet", id);
  const state = useOverlayState({ open, defaultOpen, onOpenChange, disabled });
  const ctx = contextValue(state, baseId, side, "center", disabled);
  return (
    <SheetContext.Provider value={ctx}>
      <div {...props} id={id} className={sheetClassName(className)}
        data-state={state.isOpen ? "open" : "closed"} data-side={side}>
        {children}
      </div>
    </SheetContext.Provider>
  );
}

export interface DrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Edge the panel anchors to. Default "bottom". */
  side?: DrawerSide;
  disabled?: boolean;
  children?: ReactNode;
}
export function Drawer({
  open, defaultOpen, onOpenChange, side = "bottom", disabled, id, className, children, ...props
}: DrawerProps) {
  const baseId = useBaseId("wc-drawer", id);
  const state = useOverlayState({ open, defaultOpen, onOpenChange, disabled });
  const ctx = contextValue(state, baseId, side, "center", disabled);
  return (
    <DrawerContext.Provider value={ctx}>
      <div {...props} id={id} className={drawerClassName(className)}
        data-state={state.isOpen ? "open" : "closed"} data-side={side}>
        {children}
      </div>
    </DrawerContext.Provider>
  );
}

function ModalTrigger(
  ctx: ModalContextValue | null, triggerClass: (extra?: string) => string,
  props: ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode },
  ref: React.Ref<HTMLButtonElement>,
) {
  const { className, disabled, onClick, children, ...rest } = props;
  const triggerDisabled = disabled ?? ctx?.disabled;
  return (
    <button {...rest} type="button" id={ctx?.triggerId}
      ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) (ref as { current: HTMLButtonElement | null }).current = el; }}
      className={triggerClass(className)}
      aria-haspopup="dialog" aria-expanded={ctx?.open ?? false} aria-controls={ctx?.contentId}
      disabled={triggerDisabled}
      onClick={(event) => { if (!triggerDisabled) ctx?.setOpen(true); onClick?.(event); }}>
      {children}
    </button>
  );
}

export interface SheetTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const SheetTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, SheetTriggerProps>(function SheetTrigger(props, ref) {
  return ModalTrigger(useContext(SheetContext), sheetTriggerClassName, props, ref);
});

export interface DrawerTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const DrawerTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, DrawerTriggerProps>(function DrawerTrigger(props, ref) {
  return ModalTrigger(useContext(DrawerContext), drawerTriggerClassName, props, ref);
});

export interface SheetContentProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Required: becomes the accessible name via aria-labelledby. */
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  side?: SheetSide;
  closeLabel?: string;
  children?: ReactNode;
}
export interface DrawerContentProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Required: becomes the accessible name via aria-labelledby. */
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  closeLabel?: string;
  children?: ReactNode;
}

function ModalContent(
  kind: "sheet" | "drawer", ctx: ModalContextValue | null,
  props: SheetContentProps, ref: React.Ref<HTMLDialogElement>,
) {
  const { title, description, footer, side, closeLabel, className, children, ...rest } = props;
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openerRef = useRef<Element | null>(null);
  const resolvedSide = side ?? ctx?.side ?? (kind === "drawer" ? "bottom" : "right");
  const baseId = ctx?.contentId ?? `wc-${kind}-content`;
  const titleId = `${baseId}-title`;
  const descriptionId = description ? `${baseId}-description` : undefined;
  const open = ctx?.open ?? false;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement;
      dialog.showModal();
      (dialog.querySelector<HTMLElement>(focusableSelector) ?? dialog).focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open && openerRef.current instanceof HTMLElement) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [open]);
  useEffect(() => () => {
    if (openerRef.current instanceof HTMLElement && openerRef.current.isConnected) {
      openerRef.current.focus();
    }
  }, []);

  const close = () => ctx?.setOpen(false);
  const contentClass = kind === "sheet" ? sheetContentClassName : drawerContentClassName;
  return (
    <dialog {...rest}
      ref={(el) => { dialogRef.current = el; if (typeof ref === "function") ref(el); else if (ref) (ref as { current: HTMLDialogElement | null }).current = el; }}
      id={baseId} className={contentClass(resolvedSide, className)}
      data-side={resolvedSide} data-state={open ? "open" : "closed"}
      aria-modal="true" tabIndex={-1} aria-labelledby={titleId} aria-describedby={descriptionId}
      onClose={() => { if (open) close(); }}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onKeyDown={(event: KeyboardEvent<HTMLDialogElement>) => {
        if (event.key !== "Tab" || !dialogRef.current) return;
        const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector));
        const target = trapTabTarget(focusables, document.activeElement as HTMLElement, event.shiftKey);
        if (target) { event.preventDefault(); target.focus(); }
      }}
      onClick={(event: MouseEvent<HTMLDialogElement>) => {
        // Backdrop/overlay clicks land on the <dialog> element itself.
        if (event.target === dialogRef.current) close();
      }}>
      {kind === "drawer" ? <div className={drawerHandleClassName()} aria-hidden="true" /> : null}
      <div className={`wc-${kind}__header`}>
        <div>
          <h2 className={`wc-${kind}__title`} id={titleId}>{title}</h2>
          {description ? <p className={`wc-${kind}__description`} id={descriptionId}>{description}</p> : null}
        </div>
        <button type="button" className={`wc-${kind}__close`}
          aria-label={closeLabel ?? `Close ${kind}`} onClick={close}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {children ? <div className={`wc-${kind}__body`}>{children}</div> : null}
      {footer ? <div className={`wc-${kind}__footer`}>{footer}</div> : null}
    </dialog>
  );
}

export const SheetContent = /*#__PURE__*/ forwardRef<HTMLDialogElement, SheetContentProps>(function SheetContent(props, ref) {
  return ModalContent("sheet", useContext(SheetContext), props, ref);
});
export const DrawerContent = /*#__PURE__*/ forwardRef<HTMLDialogElement, DrawerContentProps>(function DrawerContent(props, ref) {
  return ModalContent("drawer", useContext(DrawerContext), props, ref);
});

function ModalClose(
  ctx: ModalContextValue | null, triggerClass: (extra?: string) => string,
  props: ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode },
  ref: React.Ref<HTMLButtonElement>,
) {
  const { className, onClick, children, ...rest } = props;
  return (
    <button {...rest} ref={ref} type="button" className={triggerClass(className)}
      onClick={(event) => { ctx?.setOpen(false); onClick?.(event); }}>
      {children}
    </button>
  );
}

export interface SheetCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const SheetClose = /*#__PURE__*/ forwardRef<HTMLButtonElement, SheetCloseProps>(function SheetClose(props, ref) {
  return ModalClose(useContext(SheetContext), sheetTriggerClassName, props, ref);
});
export interface DrawerCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const DrawerClose = /*#__PURE__*/ forwardRef<HTMLButtonElement, DrawerCloseProps>(function DrawerClose(props, ref) {
  return ModalClose(useContext(DrawerContext), drawerTriggerClassName, props, ref);
});
