import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import type {
  AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, KeyboardEvent,
  MouseEvent, PointerEvent as ReactPointerEvent, ReactNode,
} from "react";
import {
  alertDialogActionClassName, alertDialogCancelClassName, alertDialogClassName,
  alertDialogContentClassName, alertDialogDescriptionClassName, alertDialogFooterClassName,
  alertDialogTitleClassName, alertDialogTriggerClassName, contextMenuClassName,
  contextMenuContentClassName, contextMenuItemClassName, contextMenuLabelClassName,
  contextMenuNextIndex, contextMenuSeparatorClassName, contextMenuShortcutClassName,
  contextMenuTriggerClassName, contextMenuTypeaheadIndex, focusableSelector,
  menubarClassName, menubarContentClassName, menubarItemClassName, menubarLabelClassName,
  menubarMenuClassName, menubarMenuNextIndex, menubarNextIndex, menubarSeparatorClassName,
  menubarShortcutClassName, menubarTriggerClassName, menubarTypeaheadIndex,
  navigationMenuClassName, navigationMenuContentClassName, navigationMenuItemClassName,
  navigationMenuLinkClassName, navigationMenuListClassName, navigationMenuNextIndex,
  safeHref, safeTargetRel,
  navigationMenuTriggerClassName, toggleGroupClassName, toggleGroupItemClassName,
  toggleGroupNextIndex, toggleGroupNextValue, trapTabTarget,
} from "@wrapcraft/core";
import type {
  AlertDialogSize, AlertDialogVariant, ContextMenuItemVariant, MenubarItemVariant,
  MenubarSize, NavigationMenuOrientation, ToggleGroupOrientation, ToggleGroupSize,
  ToggleGroupType, ToggleGroupVariant,
} from "@wrapcraft/core";

/**
 * Navigation primitives. AlertDialog is a modal native <dialog> that must be
 * answered (cancel focused first, backdrop does not dismiss); ContextMenu and
 * Menubar reuse the DropdownMenu menu keyboard model; NavigationMenu is a
 * labelled nav of real links with disclosure panels; ToggleGroup is a
 * labelled group of aria-pressed buttons with roving tabindex.
 */

function useBaseId(prefix: string, id?: string): string {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
}

function menuItems(root: HTMLElement | null): HTMLElement[] {
  return [...(root?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
}
function menuItemStates(items: HTMLElement[]) {
  return items.map((el) => ({
    disabled: el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true",
    label: el.dataset.label ?? el.textContent ?? "",
  }));
}
type NextIndex = (items: { disabled?: boolean; label?: string }[], current: number, key: string) => number;
/** Shared menu key handling; returns true when the key was handled. */
function handleMenuKey(
  event: KeyboardEvent<HTMLElement>, opts: {
    nextIndex: NextIndex;
    typeahead: (items: { disabled?: boolean; label?: string }[], current: number, q: string) => number;
    query: { current: { query: string; at: number } };
    onEscape: () => void;
    onTab?: () => void;
  },
): boolean {
  const items = menuItems(event.currentTarget);
  const states = menuItemStates(items);
  const current = items.indexOf(document.activeElement as HTMLElement);
  if (event.key === "Escape") { event.preventDefault(); opts.onEscape(); return true; }
  if (event.key === "Tab") { opts.onTab?.(); return true; }
  if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
    event.preventDefault();
    items[opts.nextIndex(states, current, event.key)]?.focus();
    return true;
  }
  if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
    const now = Date.now();
    const query = now - opts.query.current.at < 700
      ? opts.query.current.query + event.key : event.key;
    opts.query.current = { query, at: now };
    const index = opts.typeahead(states, current, query);
    if (index !== current) items[index]?.focus();
    return true;
  }
  return false;
}

/* ------------------------------ AlertDialog ------------------------------- */

interface AlertDialogContextValue {
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  registerTrigger: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
}
const AlertDialogContext = /*#__PURE__*/ createContext<AlertDialogContextValue | null>(null);

export interface AlertDialogProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
}
/** Modal decision dialog: title + description required, explicit confirm wording. */
export function AlertDialog({
  open, defaultOpen, onOpenChange, disabled, id, className, children, ...props
}: AlertDialogProps) {
  const baseId = useBaseId("wc-alert-dialog", id);
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const triggerRef = useRef<HTMLElement | null>(null);
  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const ctx: AlertDialogContextValue = {
    open: isOpen, disabled,
    triggerId: `${baseId}-trigger`, contentId: `${baseId}-content`, setOpen,
    registerTrigger: (el) => { triggerRef.current = el; },
    focusTrigger: () => triggerRef.current?.focus(),
  };
  return (
    <AlertDialogContext.Provider value={ctx}>
      <div {...props} id={id} className={alertDialogClassName(className)}
        data-state={isOpen ? "open" : "closed"}>
        {children}
      </div>
    </AlertDialogContext.Provider>
  );
}

export interface AlertDialogTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export const AlertDialogTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  function AlertDialogTrigger({ className, disabled, onClick, children, ...props }, ref) {
    const ctx = useContext(AlertDialogContext);
    const triggerDisabled = disabled ?? ctx?.disabled;
    return (
      <button {...props} type="button" id={ctx?.triggerId}
        ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        className={alertDialogTriggerClassName(className)}
        aria-haspopup="dialog" aria-expanded={ctx?.open ?? false} aria-controls={ctx?.contentId}
        disabled={triggerDisabled}
        onClick={(event) => { if (!triggerDisabled) ctx?.setOpen(true); onClick?.(event); }}>
        {children}
      </button>
    );
  },
);

export interface AlertDialogContentProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Required: names the decision, becomes the accessible name. */
  title: ReactNode;
  /** Required: states the consequence of confirming. */
  description: ReactNode;
  /** Required: names the action, e.g. "Delete project" — never "OK". */
  confirmLabel: string;
  cancelLabel?: string;
  variant?: AlertDialogVariant;
  size?: AlertDialogSize;
  onConfirm?: () => void;
  onCancel?: () => void;
  children?: ReactNode;
}
export const AlertDialogContent = /*#__PURE__*/ forwardRef<HTMLDialogElement, AlertDialogContentProps>(
  function AlertDialogContent({
    title, description, confirmLabel, cancelLabel = "Cancel", variant = "default",
    size = "md", onConfirm, onCancel, className, children, ...props
  }, ref) {
    const ctx = useContext(AlertDialogContext);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const cancelRef = useRef<HTMLButtonElement | null>(null);
    const openerRef = useRef<Element | null>(null);
    const open = ctx?.open ?? false;
    const baseId = ctx?.contentId ?? "wc-alert-dialog-content";
    const titleId = `${baseId}-title`;
    const descriptionId = `${baseId}-description`;

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (open && !dialog.open) {
        openerRef.current = document.activeElement;
        dialog.showModal();
        // Safe choice first: focus cancel, not the destructive action.
        (cancelRef.current ?? dialog).focus();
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

    const cancel = () => { onCancel?.(); ctx?.setOpen(false); };
    const confirm = () => { onConfirm?.(); ctx?.setOpen(false); };

    return (
      <dialog {...props} id={ctx?.contentId}
        ref={(el) => { dialogRef.current = el; if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        role="alertdialog" aria-modal="true" tabIndex={-1}
        aria-labelledby={titleId} aria-describedby={descriptionId}
        data-variant={variant} data-size={size}
        className={alertDialogContentClassName(size, variant, className)}
        onCancel={(event) => { event.preventDefault(); cancel(); }}
        onClose={() => { if (open) cancel(); }}
        onClick={(event: MouseEvent<HTMLDialogElement>) => {
          // Backdrop clicks do not dismiss an alert dialog: choose an answer.
          if (event.target === dialogRef.current) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab" || !dialogRef.current) return;
          const focusables = Array.from(
            dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector));
          const target = trapTabTarget(
            focusables, document.activeElement as HTMLElement, event.shiftKey);
          if (target) { event.preventDefault(); target.focus(); }
        }}>
        <h2 className={alertDialogTitleClassName()} id={titleId}>{title}</h2>
        <p className={alertDialogDescriptionClassName()} id={descriptionId}>{description}</p>
        {children ? <div className="wc-alert-dialog__body">{children}</div> : null}
        <div className={alertDialogFooterClassName()}>
          <button type="button" ref={cancelRef} className={alertDialogCancelClassName()}
            onClick={cancel}>{cancelLabel}</button>
          <button type="button" className={alertDialogActionClassName(variant)}
            data-variant={variant} onClick={confirm}>{confirmLabel}</button>
        </div>
      </dialog>
    );
  },
);

/* ------------------------------ ContextMenu ------------------------------- */

interface ContextMenuContextValue {
  open: boolean;
  disabled?: boolean;
  label: string;
  triggerId: string;
  contentId: string;
  position: { x: number; y: number } | null;
  setOpen: (open: boolean, position?: { x: number; y: number } | null) => void;
  registerTrigger: (el: HTMLElement | null) => void;
  registerContent: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
  focusItem: (position: "first" | "last") => void;
}
const ContextMenuContext = /*#__PURE__*/ createContext<ContextMenuContextValue | null>(null);

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the actions apply to; names the trigger region and the menu. */
  label: string;
  disabled?: boolean;
  children?: ReactNode;
}
/** Right-click / long-press / Shift+F10 menu reusing the DropdownMenu keyboard model. */
export function ContextMenu({
  open, defaultOpen, onOpenChange, label, disabled, id, className, children, ...props
}: ContextMenuProps) {
  const baseId = useBaseId("wc-context-menu", id);
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const setOpen = (next: boolean, pos?: { x: number; y: number } | null) => {
    if (disabled && next) return;
    if (pos !== undefined) setPosition(pos);
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const focusItem = (which: "first" | "last") => {
    requestAnimationFrame(() => {
      const items = menuItems(contentRef.current)
        .filter((el) => !el.hasAttribute("disabled"));
      (which === "first" ? items[0] : items[items.length - 1])?.focus();
    });
  };
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        if (rootRef.current.contains(document.activeElement)) triggerRef.current?.focus();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  const ctx: ContextMenuContextValue = {
    open: isOpen, disabled, label, position,
    triggerId: `${baseId}-trigger`, contentId: `${baseId}-content`, setOpen,
    registerTrigger: (el) => { triggerRef.current = el; },
    registerContent: (el) => { contentRef.current = el; },
    focusTrigger: () => triggerRef.current?.focus(),
    focusItem,
  };
  return (
    <ContextMenuContext.Provider value={ctx}>
      <div {...props} ref={rootRef} id={id} className={contextMenuClassName(className)}
        data-state={isOpen ? "open" : "closed"}>
        {children}
      </div>
    </ContextMenuContext.Provider>
  );
}

export interface ContextMenuTriggerProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  children?: ReactNode;
}
export const ContextMenuTrigger = /*#__PURE__*/ forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  function ContextMenuTrigger(
    { className, disabled, onContextMenu, onKeyDown, onPointerDown, onPointerUp, children, ...props },
    ref,
  ) {
    const ctx = useContext(ContextMenuContext);
    const triggerDisabled = disabled ?? ctx?.disabled;
    const longPress = useRef<number | undefined>(undefined);
    const openAt = (x: number, y: number, el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      ctx?.setOpen(true, { x: x - rect.left, y: y - rect.top });
      ctx?.focusItem("first");
    };
    return (
      <div {...props} id={ctx?.triggerId} role="button" tabIndex={triggerDisabled ? -1 : 0}
        ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        className={contextMenuTriggerClassName(className)}
        aria-label={ctx?.label} aria-haspopup="menu"
        aria-expanded={ctx?.open ?? false} aria-controls={ctx?.contentId}
        aria-disabled={triggerDisabled || undefined}
        onContextMenu={(event: MouseEvent<HTMLDivElement>) => {
          onContextMenu?.(event);
          if (triggerDisabled || event.defaultPrevented) return;
          event.preventDefault();
          openAt(event.clientX, event.clientY, event.currentTarget);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (triggerDisabled || event.defaultPrevented) return;
          if (event.key === "Enter" || event.key === " "
            || event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            ctx?.setOpen(true, null);
            ctx?.focusItem("first");
          }
        }}
        onPointerDown={(event: ReactPointerEvent<HTMLDivElement>) => {
          onPointerDown?.(event);
          if (triggerDisabled || event.pointerType === "mouse") return;
          const { clientX, clientY, currentTarget } = event;
          longPress.current = window.setTimeout(() => openAt(clientX, clientY, currentTarget), 500);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          window.clearTimeout(longPress.current);
        }}>
        {children}
      </div>
    );
  },
);

export interface ContextMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
export const ContextMenuContent = /*#__PURE__*/ forwardRef<HTMLDivElement, ContextMenuContentProps>(
  function ContextMenuContent({ className, children, onKeyDown, style, ...props }, ref) {
    const ctx = useContext(ContextMenuContext);
    const typeahead = useRef<{ query: string; at: number }>({ query: "", at: 0 });
    return (
      <div {...props} id={ctx?.contentId} role="menu" aria-label={ctx?.label}
        ref={(el) => { ctx?.registerContent(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        hidden={!ctx?.open} data-state={ctx?.open ? "open" : "closed"}
        className={contextMenuContentClassName(className)}
        style={ctx?.position ? { left: ctx.position.x, top: ctx.position.y, ...style } : style}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!ctx?.open) return;
          handleMenuKey(event, {
            nextIndex: contextMenuNextIndex, typeahead: contextMenuTypeaheadIndex,
            query: typeahead,
            onEscape: () => { ctx.setOpen(false); ctx.focusTrigger(); },
            onTab: () => ctx.setOpen(false),
          });
        }}>
        {children}
      </div>
    );
  },
);

export interface ContextMenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ContextMenuItemVariant;
  onSelect?: () => void;
  children?: ReactNode;
}
export const ContextMenuItem = /*#__PURE__*/ forwardRef<HTMLButtonElement, ContextMenuItemProps>(
  function ContextMenuItem(
    { className, variant = "default", disabled, onSelect, onClick, children, ...props }, ref,
  ) {
    const ctx = useContext(ContextMenuContext);
    return (
      <button {...props} ref={ref} type="button" role="menuitem" tabIndex={-1}
        data-label={typeof children === "string" ? children : undefined}
        data-variant={variant} disabled={disabled} aria-disabled={disabled || undefined}
        className={contextMenuItemClassName(variant, className)}
        onClick={(event) => {
          if (!disabled) { onSelect?.(); ctx?.setOpen(false); ctx?.focusTrigger(); }
          onClick?.(event);
        }}>
        {children}
      </button>
    );
  },
);

export interface ContextMenuLabelProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const ContextMenuLabel = /*#__PURE__*/ forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  function ContextMenuLabel({ className, children, ...props }, ref) {
    return <div {...props} ref={ref} role="presentation" className={contextMenuLabelClassName(className)}>{children}</div>;
  },
);
export type ContextMenuSeparatorProps = HTMLAttributes<HTMLHRElement>;
export const ContextMenuSeparator = /*#__PURE__*/ forwardRef<HTMLHRElement, ContextMenuSeparatorProps>(
  function ContextMenuSeparator({ className, ...props }, ref) {
    return <hr {...props} ref={ref} aria-hidden="true" className={contextMenuSeparatorClassName(className)} />;
  },
);
export interface ContextMenuShortcutProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
export const ContextMenuShortcut = /*#__PURE__*/ forwardRef<HTMLSpanElement, ContextMenuShortcutProps>(
  function ContextMenuShortcut({ className, children, ...props }, ref) {
    return <span {...props} ref={ref} aria-hidden="true" className={contextMenuShortcutClassName(className)}>{children}</span>;
  },
);

/* -------------------------------- Menubar --------------------------------- */

interface MenubarContextValue {
  openValue: string | null;
  focusedValue: string | undefined;
  size: MenubarSize;
  baseId: string;
  setOpenValue: (value: string | null) => void;
  setFocusedValue: (value: string) => void;
  register: (value: string, disabled: boolean) => string[];
  focusTrigger: (value: string) => void;
  focusItem: (value: string, position: "first" | "last") => void;
  moveTrigger: (from: string, key: string, open: boolean) => void;
}
const MenubarContext = /*#__PURE__*/ createContext<MenubarContextValue | null>(null);
interface MenubarMenuContextValue { value: string; triggerId: string; contentId: string }
const MenubarMenuContext = /*#__PURE__*/ createContext<MenubarMenuContextValue | null>(null);

export interface MenubarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Accessible label for the menubar. Default "Menu bar". */
  label?: string;
  size?: MenubarSize;
  children?: ReactNode;
}
/** App-style command bar: menubar/menu roles, roving tabindex, arrow navigation. */
export function Menubar({ label = "Menu bar", size = "md", id, className, children, ...props }: MenubarProps) {
  const baseId = useBaseId("wc-menubar", id);
  const [openValue, setOpenValue] = useState<string | null>(null);
  const [focusedValue, setFocusedValue] = useState<string | undefined>(undefined);
  const registry = useRef<{ value: string; disabled: boolean }[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const triggers = () => [...(rootRef.current?.querySelectorAll<HTMLElement>(
    "[data-wc-menubar-trigger]") ?? [])];
  const focusTrigger = (value: string) => {
    setFocusedValue(value);
    triggers().find((el) => el.dataset.wcMenubarTrigger === value)?.focus();
  };
  const focusItem = (value: string, position: "first" | "last") => {
    requestAnimationFrame(() => {
      const content = rootRef.current?.querySelector<HTMLElement>(
        `[data-wc-menubar-content="${value}"]`);
      const items = menuItems(content ?? null).filter((el) => !el.hasAttribute("disabled"));
      (position === "first" ? items[0] : items[items.length - 1])?.focus();
    });
  };
  const moveTrigger = (from: string, key: string, open: boolean) => {
    const states = registry.current.map((entry) => ({ disabled: entry.disabled }));
    const current = registry.current.findIndex((entry) => entry.value === from);
    const next = registry.current[menubarNextIndex(states, current, key)]?.value;
    if (!next) return;
    if (open) setOpenValue(next);
    focusTrigger(next);
  };
  useEffect(() => {
    if (!openValue) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        if (rootRef.current.contains(document.activeElement) && openValue) focusTrigger(openValue);
        setOpenValue(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // focusTrigger identity changes per render; openValue is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openValue]);

  const ctx: MenubarContextValue = {
    openValue, focusedValue, size, baseId, setOpenValue, setFocusedValue,
    register: (value, disabled) => {
      const existing = registry.current.find((entry) => entry.value === value);
      if (existing) existing.disabled = disabled;
      else registry.current.push({ value, disabled });
      return registry.current.map((entry) => entry.value);
    },
    focusTrigger, focusItem, moveTrigger,
  };
  return (
    <MenubarContext.Provider value={ctx}>
      <div {...props} ref={rootRef} id={id} role="menubar" aria-label={label}
        aria-orientation="horizontal" data-size={size}
        className={menubarClassName(size, className)}>
        {children}
      </div>
    </MenubarContext.Provider>
  );
}

export interface MenubarMenuProps extends HTMLAttributes<HTMLDivElement> {
  /** Stable value identifying this menu, e.g. "file". */
  value: string;
  children?: ReactNode;
}
export function MenubarMenu({ value, className, children, ...props }: MenubarMenuProps) {
  const bar = useContext(MenubarContext);
  const base = `${bar?.baseId ?? "wc-menubar"}-${value}`;
  const ctx: MenubarMenuContextValue = {
    value, triggerId: `${base}-trigger`, contentId: `${base}-content`,
  };
  return (
    <MenubarMenuContext.Provider value={ctx}>
      <div {...props} role="presentation" className={menubarMenuClassName(className)}
        data-state={bar?.openValue === value ? "open" : "closed"}>
        {children}
      </div>
    </MenubarMenuContext.Provider>
  );
}

export interface MenubarTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export const MenubarTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, MenubarTriggerProps>(
  function MenubarTrigger({ className, disabled, onClick, onKeyDown, onFocus, onMouseEnter, children, ...props }, ref) {
    const bar = useContext(MenubarContext);
    const menu = useContext(MenubarMenuContext);
    const value = menu?.value ?? "";
    const registered = bar ? bar.register(value, Boolean(disabled)) : [value];
    const open = bar?.openValue === value;
    const tabbable = (bar?.focusedValue ?? registered[0]) === value;
    const openMenu = (position: "first" | "last") => {
      bar?.setOpenValue(value);
      bar?.focusItem(value, position);
    };
    return (
      <button {...props} ref={ref} type="button" role="menuitem" id={menu?.triggerId}
        data-wc-menubar-trigger={value}
        className={menubarTriggerClassName(className)}
        aria-haspopup="menu" aria-expanded={open} aria-controls={menu?.contentId}
        tabIndex={tabbable && !disabled ? 0 : -1} disabled={disabled}
        onFocus={(event) => { bar?.setFocusedValue(value); onFocus?.(event); }}
        onMouseEnter={(event) => {
          onMouseEnter?.(event);
          if (!disabled && bar?.openValue && !open) bar.setOpenValue(value);
        }}
        onClick={(event) => {
          if (!disabled) bar?.setOpenValue(open ? null : value);
          onClick?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!bar || disabled || event.defaultPrevented) return;
          if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            bar.moveTrigger(value, event.key, Boolean(bar.openValue));
          } else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault(); openMenu("first");
          } else if (event.key === "ArrowUp") {
            event.preventDefault(); openMenu("last");
          } else if (event.key === "Escape" && open) {
            event.preventDefault(); bar.setOpenValue(null);
          }
        }}>
        {children}
      </button>
    );
  },
);

export interface MenubarContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
export const MenubarContent = /*#__PURE__*/ forwardRef<HTMLDivElement, MenubarContentProps>(
  function MenubarContent({ className, children, onKeyDown, ...props }, ref) {
    const bar = useContext(MenubarContext);
    const menu = useContext(MenubarMenuContext);
    const value = menu?.value ?? "";
    const open = bar?.openValue === value;
    const typeahead = useRef<{ query: string; at: number }>({ query: "", at: 0 });
    return (
      <div {...props} ref={ref} id={menu?.contentId} role="menu"
        aria-labelledby={menu?.triggerId} data-wc-menubar-content={value}
        hidden={!open} data-state={open ? "open" : "closed"}
        className={menubarContentClassName(className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!bar || !open) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            bar.moveTrigger(value, event.key, true);
            return;
          }
          handleMenuKey(event, {
            nextIndex: menubarMenuNextIndex, typeahead: menubarTypeaheadIndex,
            query: typeahead,
            onEscape: () => { bar.setOpenValue(null); bar.focusTrigger(value); },
            onTab: () => bar.setOpenValue(null),
          });
        }}>
        {children}
      </div>
    );
  },
);

export interface MenubarItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MenubarItemVariant;
  onSelect?: () => void;
  children?: ReactNode;
}
export const MenubarItem = /*#__PURE__*/ forwardRef<HTMLButtonElement, MenubarItemProps>(
  function MenubarItem(
    { className, variant = "default", disabled, onSelect, onClick, children, ...props }, ref,
  ) {
    const bar = useContext(MenubarContext);
    const menu = useContext(MenubarMenuContext);
    return (
      <button {...props} ref={ref} type="button" role="menuitem" tabIndex={-1}
        data-label={typeof children === "string" ? children : undefined}
        data-variant={variant} disabled={disabled} aria-disabled={disabled || undefined}
        className={menubarItemClassName(variant, className)}
        onClick={(event) => {
          if (!disabled) {
            onSelect?.();
            bar?.setOpenValue(null);
            if (menu) bar?.focusTrigger(menu.value);
          }
          onClick?.(event);
        }}>
        {children}
      </button>
    );
  },
);

export interface MenubarLabelProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const MenubarLabel = /*#__PURE__*/ forwardRef<HTMLDivElement, MenubarLabelProps>(
  function MenubarLabel({ className, children, ...props }, ref) {
    return <div {...props} ref={ref} role="presentation" className={menubarLabelClassName(className)}>{children}</div>;
  },
);
export type MenubarSeparatorProps = HTMLAttributes<HTMLHRElement>;
export const MenubarSeparator = /*#__PURE__*/ forwardRef<HTMLHRElement, MenubarSeparatorProps>(
  function MenubarSeparator({ className, ...props }, ref) {
    return <hr {...props} ref={ref} aria-hidden="true" className={menubarSeparatorClassName(className)} />;
  },
);
export interface MenubarShortcutProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
export const MenubarShortcut = /*#__PURE__*/ forwardRef<HTMLSpanElement, MenubarShortcutProps>(
  function MenubarShortcut({ className, children, ...props }, ref) {
    return <span {...props} ref={ref} aria-hidden="true" className={menubarShortcutClassName(className)}>{children}</span>;
  },
);

/* ---------------------------- NavigationMenu ------------------------------ */

interface NavigationMenuContextValue {
  openValue: string | null;
  orientation: NavigationMenuOrientation;
  baseId: string;
  setOpenValue: (value: string | null) => void;
  register: (value: string, disabled: boolean) => void;
  focusTrigger: (value: string) => void;
  focusFirstLink: (value: string) => void;
  moveTrigger: (from: string, key: string) => void;
}
const NavigationMenuContext = /*#__PURE__*/ createContext<NavigationMenuContextValue | null>(null);
interface NavigationMenuItemContextValue { value: string; triggerId: string; contentId: string }
const NavigationMenuItemContext = /*#__PURE__*/ createContext<NavigationMenuItemContextValue | null>(null);

export interface NavigationMenuProps extends Omit<HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  /** Landmark label. Default "Main"; use a distinct label per nav. */
  label?: string;
  orientation?: NavigationMenuOrientation;
  /** Open panel value (controlled); null closes all. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  children?: ReactNode;
}
/** Labelled nav landmark: real links plus disclosure triggers, Escape closes. */
export function NavigationMenu({
  label = "Main", orientation = "horizontal", value, defaultValue, onValueChange,
  id, className, children, ...props
}: NavigationMenuProps) {
  const baseId = useBaseId("wc-navigation-menu", id);
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const openValue = value !== undefined ? value : internal;
  const registry = useRef<{ value: string; disabled: boolean }[]>([]);
  const rootRef = useRef<HTMLElement | null>(null);
  const setOpenValue = (next: string | null) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  const focusTrigger = (triggerValue: string) => {
    rootRef.current?.querySelector<HTMLElement>(
      `[data-wc-nav-trigger="${triggerValue}"]`)?.focus();
  };
  const ctx: NavigationMenuContextValue = {
    openValue, orientation, baseId, setOpenValue,
    register: (entryValue, disabled) => {
      const existing = registry.current.find((entry) => entry.value === entryValue);
      if (existing) existing.disabled = disabled;
      else registry.current.push({ value: entryValue, disabled });
    },
    focusTrigger,
    focusFirstLink: (entryValue) => {
      requestAnimationFrame(() => {
        rootRef.current?.querySelector<HTMLElement>(
          `[data-wc-nav-content="${entryValue}"] a[href]`)?.focus();
      });
    },
    moveTrigger: (from, key) => {
      const states = registry.current.map((entry) => ({ disabled: entry.disabled }));
      const current = registry.current.findIndex((entry) => entry.value === from);
      const next = registry.current[
        navigationMenuNextIndex(states, current, key, orientation)]?.value;
      if (next) focusTrigger(next);
    },
  };
  useEffect(() => {
    if (!openValue) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        if (rootRef.current.contains(document.activeElement) && openValue) focusTrigger(openValue);
        setOpenValue(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openValue]);
  return (
    <NavigationMenuContext.Provider value={ctx}>
      <nav {...props} ref={rootRef} id={id} aria-label={label}
        data-orientation={orientation}
        className={navigationMenuClassName(orientation, className)}>
        {children}
      </nav>
    </NavigationMenuContext.Provider>
  );
}

export interface NavigationMenuListProps extends HTMLAttributes<HTMLUListElement> {
  children?: ReactNode;
}
export const NavigationMenuList = /*#__PURE__*/ forwardRef<HTMLUListElement, NavigationMenuListProps>(
  function NavigationMenuList({ className, children, ...props }, ref) {
    return (
      <ul {...props} ref={ref} className={navigationMenuListClassName(className)}>{children}</ul>
    );
  },
);

export interface NavigationMenuItemProps extends HTMLAttributes<HTMLLIElement> {
  /** Stable value for disclosure items; plain link items may omit it. */
  value?: string;
  children?: ReactNode;
}
export function NavigationMenuItem({ value = "", className, children, ...props }: NavigationMenuItemProps) {
  const nav = useContext(NavigationMenuContext);
  const base = `${nav?.baseId ?? "wc-navigation-menu"}-${value}`;
  const ctx: NavigationMenuItemContextValue = {
    value, triggerId: `${base}-trigger`, contentId: `${base}-content`,
  };
  return (
    <NavigationMenuItemContext.Provider value={ctx}>
      <li {...props} className={navigationMenuItemClassName(className)}
        data-state={value && nav?.openValue === value ? "open" : "closed"}>
        {children}
      </li>
    </NavigationMenuItemContext.Provider>
  );
}

export interface NavigationMenuTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export const NavigationMenuTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, NavigationMenuTriggerProps>(
  function NavigationMenuTrigger({ className, disabled, onClick, onKeyDown, children, ...props }, ref) {
    const nav = useContext(NavigationMenuContext);
    const item = useContext(NavigationMenuItemContext);
    const value = item?.value ?? "";
    nav?.register(value, Boolean(disabled));
    const open = nav?.openValue === value && value !== "";
    const moveKeys = nav?.orientation === "vertical"
      ? ["ArrowDown", "ArrowUp", "Home", "End"]
      : ["ArrowRight", "ArrowLeft", "Home", "End"];
    return (
      <button {...props} ref={ref} type="button" id={item?.triggerId}
        data-wc-nav-trigger={value}
        className={navigationMenuTriggerClassName(className)}
        aria-expanded={open} aria-controls={item?.contentId} disabled={disabled}
        onClick={(event) => {
          if (!disabled) nav?.setOpenValue(open ? null : value);
          onClick?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!nav || disabled || event.defaultPrevented) return;
          if (event.key === "Escape" && open) {
            event.preventDefault(); nav.setOpenValue(null);
          } else if (event.key === "ArrowDown" && nav.orientation === "horizontal") {
            event.preventDefault(); nav.setOpenValue(value); nav.focusFirstLink(value);
          } else if (moveKeys.includes(event.key)) {
            event.preventDefault(); nav.moveTrigger(value, event.key);
          }
        }}>
        {children}
        <span aria-hidden="true">▾</span>
      </button>
    );
  },
);

export interface NavigationMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
export const NavigationMenuContent = /*#__PURE__*/ forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  function NavigationMenuContent({ className, children, onKeyDown, ...props }, ref) {
    const nav = useContext(NavigationMenuContext);
    const item = useContext(NavigationMenuItemContext);
    const value = item?.value ?? "";
    const open = nav?.openValue === value && value !== "";
    return (
      <div {...props} ref={ref} id={item?.contentId} data-wc-nav-content={value}
        role="group" aria-labelledby={item?.triggerId} hidden={!open}
        data-state={open ? "open" : "closed"}
        className={navigationMenuContentClassName(className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && open) {
            event.preventDefault();
            nav?.setOpenValue(null);
            nav?.focusTrigger(value);
          }
        }}>
        {children}
      </div>
    );
  },
);

export interface NavigationMenuLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Current page: aria-current="page" plus the active style. */
  active?: boolean;
  children?: ReactNode;
}
export const NavigationMenuLink = /*#__PURE__*/ forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink({ active, className, children, href, target, rel, ...props }, ref) {
    return (
      <a {...props} ref={ref} href={safeHref(href)} target={target}
        rel={safeTargetRel(target, rel)}
        aria-current={active ? "page" : undefined}
        data-active={active || undefined}
        className={navigationMenuLinkClassName(Boolean(active), className)}>
        {children}
      </a>
    );
  },
);

/* ------------------------------ ToggleGroup ------------------------------- */

interface ToggleGroupContextValue {
  type: ToggleGroupType;
  pressed: string[];
  variant: ToggleGroupVariant;
  size: ToggleGroupSize;
  orientation: ToggleGroupOrientation;
  disabled?: boolean;
  focusedValue: string | undefined;
  setFocusedValue: (value: string) => void;
  register: (value: string, disabled: boolean) => string[];
  toggle: (value: string) => void;
  moveFocus: (from: string, key: string) => void;
}
const ToggleGroupContext = /*#__PURE__*/ createContext<ToggleGroupContextValue | null>(null);

interface ToggleGroupBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Accessible label naming the set, e.g. "Text alignment". Required. */
  label: string;
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  orientation?: ToggleGroupOrientation;
  disabled?: boolean;
  children?: ReactNode;
}
export type ToggleGroupProps = ToggleGroupBaseProps & (
  | { type?: "single"; value?: string; defaultValue?: string;
      onValueChange?: (value: string) => void }
  | { type: "multiple"; value?: string[]; defaultValue?: string[];
      onValueChange?: (value: string[]) => void }
);
/** Labelled group of pressed/unpressed buttons: single or multiple, roving tabindex. */
export function ToggleGroup(props: ToggleGroupProps) {
  const {
    label, variant = "default", size = "md", orientation = "horizontal", disabled,
    className, children, ...rest
  } = props;
  const type: ToggleGroupType = props.type ?? "single";
  const toArray = (v: string | string[] | undefined): string[] =>
    v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [];
  const [internal, setInternal] = useState<string[]>(() => toArray(props.defaultValue));
  const pressed = props.value !== undefined ? toArray(props.value) : internal;
  const [focusedValue, setFocusedValue] = useState<string | undefined>(undefined);
  const registry = useRef<{ value: string; disabled: boolean }[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const toggle = (itemValue: string) => {
    if (disabled) return;
    const next = toggleGroupNextValue(pressed, itemValue, type);
    if (props.value === undefined) setInternal(next);
    if (type === "multiple") {
      (props.onValueChange as ((value: string[]) => void) | undefined)?.(next);
    } else {
      (props.onValueChange as ((value: string) => void) | undefined)?.(next[0] ?? "");
    }
  };
  const ctx: ToggleGroupContextValue = {
    type, pressed, variant, size, orientation, disabled, focusedValue, setFocusedValue,
    register: (itemValue, itemDisabled) => {
      const existing = registry.current.find((entry) => entry.value === itemValue);
      if (existing) existing.disabled = itemDisabled;
      else registry.current.push({ value: itemValue, disabled: itemDisabled });
      return registry.current.filter((e) => !e.disabled).map((e) => e.value);
    },
    toggle,
    moveFocus: (from, key) => {
      const states = registry.current.map((entry) => ({ disabled: entry.disabled }));
      const current = registry.current.findIndex((entry) => entry.value === from);
      const next = registry.current[
        toggleGroupNextIndex(states, current, key, orientation)]?.value;
      if (!next) return;
      setFocusedValue(next);
      rootRef.current?.querySelector<HTMLElement>(
        `[data-wc-toggle-group-item="${next}"]`)?.focus();
    },
  };
  const { type: _type, value: _value, defaultValue: _default, onValueChange: _onChange, ...divProps } = rest;
  return (
    <ToggleGroupContext.Provider value={ctx}>
      <div {...divProps} ref={rootRef} role="group" aria-label={label}
        data-type={type} data-variant={variant}
        data-size={size} data-orientation={orientation}
        className={toggleGroupClassName(variant, size, orientation, className)}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  children?: ReactNode;
}
export const ToggleGroupItem = /*#__PURE__*/ forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem(
    { value, className, disabled, onClick, onKeyDown, onFocus, children, ...props }, ref,
  ) {
    const group = useContext(ToggleGroupContext);
    const itemDisabled = disabled ?? group?.disabled;
    const enabled = group ? group.register(value, Boolean(itemDisabled)) : [value];
    const pressed = group?.pressed.includes(value) ?? false;
    const tabbable = (group?.focusedValue ?? enabled[0]) === value;
    const moveKeys = group?.orientation === "vertical"
      ? ["ArrowDown", "ArrowUp", "Home", "End"]
      : ["ArrowRight", "ArrowLeft", "Home", "End"];
    return (
      <button {...props} ref={ref} type="button" data-wc-toggle-group-item={value}
        className={toggleGroupItemClassName(className)}
        aria-pressed={pressed} data-state={pressed ? "on" : "off"}
        tabIndex={tabbable && !itemDisabled ? 0 : -1} disabled={itemDisabled}
        onFocus={(event) => { group?.setFocusedValue(value); onFocus?.(event); }}
        onClick={(event) => {
          if (!itemDisabled) group?.toggle(value);
          onClick?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!group || itemDisabled || event.defaultPrevented) return;
          if (moveKeys.includes(event.key)) {
            event.preventDefault();
            group.moveFocus(value, event.key);
          }
        }}>
        {children}
      </button>
    );
  },
);
