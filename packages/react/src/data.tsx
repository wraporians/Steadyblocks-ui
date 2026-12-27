import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import type {
  AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, HTMLAttributes,
  KeyboardEvent, ReactNode, TdHTMLAttributes, ThHTMLAttributes,
} from "react";
import {
  clampPaginationPage, dropdownMenuClassName, dropdownMenuContentClassName,
  dropdownMenuItemClassName, dropdownMenuLabelClassName, dropdownMenuNextIndex,
  dropdownMenuSeparatorClassName, dropdownMenuShortcutClassName,
  dropdownMenuTriggerClassName, dropdownMenuTypeaheadIndex, paginationClassName,
  paginationContentClassName, paginationEllipsisClassName, paginationItemClassName,
  paginationLinkClassName, paginationPageLabel, safeHref, safeTargetRel,
  scrollAreaClassName,
  scrollAreaViewportClassName, selectClassName, selectContentClassName,
  selectGroupClassName, selectNextIndex, selectOptionClassName, selectSelectedOption,
  selectTriggerClassName, selectTriggerText, tableAriaSort, tableBodyClassName,
  tableCaptionClassName, tableCellClassName, tableClassName, tableFooterClassName,
  tableHeadClassName, tableHeaderClassName, tableNextSortDirection, tableRowClassName,
  tableWrapperClassName,
} from "@wrapcraft/core";
import type {
  DropdownMenuAlign, DropdownMenuItemVariant, PaginationSize, ScrollAreaOrientation,
  SelectOption, SelectSize, TableSize, TableSortDirection,
} from "@wrapcraft/core";

function useBaseId(prefix: string, id?: string): string {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
}

/* ------------------------------ DropdownMenu ------------------------------ */

interface DropdownMenuContextValue {
  open: boolean;
  disabled?: boolean;
  align: DropdownMenuAlign;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  registerTrigger: (el: HTMLElement | null) => void;
  registerContent: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
  focusItem: (position: "first" | "last") => void;
}
const DropdownMenuContext = /*#__PURE__*/ createContext<DropdownMenuContextValue | null>(null);

export interface DropdownMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: DropdownMenuAlign;
  disabled?: boolean;
  children?: ReactNode;
}
/** Action menu: trigger opens, arrows/Home/End/type-ahead move, Escape returns focus. */
export function DropdownMenu({
  open, defaultOpen, onOpenChange, align = "start", disabled,
  id, className, children, ...props
}: DropdownMenuProps) {
  const baseId = useBaseId("wc-dropdown-menu", id);
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const focusItem = (position: "first" | "last") => {
    requestAnimationFrame(() => {
      const items = [...(contentRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])') ?? [])];
      (position === "first" ? items[0] : items[items.length - 1])?.focus();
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
  const ctx: DropdownMenuContextValue = {
    open: isOpen, disabled, align,
    triggerId: `${baseId}-trigger`, contentId: `${baseId}-content`,
    setOpen,
    registerTrigger: (el) => { triggerRef.current = el; },
    registerContent: (el) => { contentRef.current = el; },
    focusTrigger: () => triggerRef.current?.focus(),
    focusItem,
  };
  return (
    <DropdownMenuContext.Provider value={ctx}>
      <div {...props} ref={rootRef} id={id} className={dropdownMenuClassName(className)}
        data-state={isOpen ? "open" : "closed"}>
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export interface DropdownMenuTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export const DropdownMenuTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(
  function DropdownMenuTrigger({ className, disabled, onClick, onKeyDown, children, ...props }, ref) {
    const ctx = useContext(DropdownMenuContext);
    const triggerDisabled = disabled ?? ctx?.disabled;
    return (
      <button {...props} type="button" id={ctx?.triggerId}
        ref={(el) => { ctx?.registerTrigger(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        className={dropdownMenuTriggerClassName(className)}
        aria-haspopup="menu" aria-expanded={ctx?.open ?? false} aria-controls={ctx?.contentId}
        disabled={triggerDisabled}
        onClick={(event) => { if (!triggerDisabled) ctx?.setOpen(!ctx.open); onClick?.(event); }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (triggerDisabled || event.defaultPrevented) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            ctx?.setOpen(true);
            ctx?.focusItem(event.key === "ArrowDown" ? "first" : "last");
          }
        }}>
        {children}
        <span aria-hidden="true">▾</span>
      </button>
    );
  },
);

export interface DropdownMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
export const DropdownMenuContent = /*#__PURE__*/ forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  function DropdownMenuContent({ className, children, onKeyDown, ...props }, ref) {
    const ctx = useContext(DropdownMenuContext);
    const typeahead = useRef<{ query: string; at: number }>({ query: "", at: 0 });
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (!ctx?.open) return;
      const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
      const states = items.map((el) => ({
        disabled: el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true",
        label: el.dataset.label ?? el.textContent ?? "",
      }));
      const current = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === "Escape") {
        event.preventDefault(); ctx.setOpen(false); ctx.focusTrigger(); return;
      }
      if (event.key === "Tab") { ctx.setOpen(false); return; }
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        items[dropdownMenuNextIndex(states, current, event.key)]?.focus();
        return;
      }
      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const now = Date.now();
        const query = now - typeahead.current.at < 700
          ? typeahead.current.query + event.key : event.key;
        typeahead.current = { query, at: now };
        const index = dropdownMenuTypeaheadIndex(states, current, query);
        if (index !== current) items[index]?.focus();
      }
    };
    return (
      <div {...props} id={ctx?.contentId} role="menu" aria-labelledby={ctx?.triggerId}
        ref={(el) => { ctx?.registerContent(el); if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }}
        hidden={!ctx?.open} data-state={ctx?.open ? "open" : "closed"}
        className={dropdownMenuContentClassName(ctx?.align, className)}
        onKeyDown={handleKeyDown}>
        {children}
      </div>
    );
  },
);

export interface DropdownMenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DropdownMenuItemVariant;
  /** Fires on activation, before the menu closes and focus returns. */
  onSelect?: () => void;
  children?: ReactNode;
}
export const DropdownMenuItem = /*#__PURE__*/ forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
    { className, variant = "default", disabled, onSelect, onClick, children, ...props }, ref,
  ) {
    const ctx = useContext(DropdownMenuContext);
    return (
      <button {...props} ref={ref} type="button" role="menuitem" tabIndex={-1}
        data-label={typeof children === "string" ? children : undefined}
        data-variant={variant} disabled={disabled}
        aria-disabled={disabled || undefined}
        className={dropdownMenuItemClassName(variant, className)}
        onClick={(event) => {
          if (!disabled) { onSelect?.(); ctx?.setOpen(false); ctx?.focusTrigger(); }
          onClick?.(event);
        }}>
        {children}
      </button>
    );
  },
);

export interface DropdownMenuLabelProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const DropdownMenuLabel = /*#__PURE__*/ forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  function DropdownMenuLabel({ className, children, ...props }, ref) {
    return <div {...props} ref={ref} role="presentation" className={dropdownMenuLabelClassName(className)}>{children}</div>;
  },
);

export type DropdownMenuSeparatorProps = HTMLAttributes<HTMLHRElement>;
export const DropdownMenuSeparator = /*#__PURE__*/ forwardRef<HTMLHRElement, DropdownMenuSeparatorProps>(
  function DropdownMenuSeparator({ className, ...props }, ref) {
    return <hr {...props} ref={ref} aria-hidden="true" className={dropdownMenuSeparatorClassName(className)} />;
  },
);

export interface DropdownMenuShortcutProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
export const DropdownMenuShortcut = /*#__PURE__*/ forwardRef<HTMLSpanElement, DropdownMenuShortcutProps>(
  function DropdownMenuShortcut({ className, children, ...props }, ref) {
    return <span {...props} ref={ref} aria-hidden="true" className={dropdownMenuShortcutClassName(className)}>{children}</span>;
  },
);

/* --------------------------------- Select --------------------------------- */

export interface SelectProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  size?: SelectSize;
  disabled?: boolean;
  required?: boolean;
  name?: string;
}
/** Custom listbox select: combobox trigger, aria-activedescendant highlight, grouped options. */
export function Select({
  label, description, error, options, value, defaultValue, onValueChange,
  placeholder = "Select an option", size = "md", disabled, required, name,
  id, className, ...props
}: SelectProps) {
  const baseId = useBaseId("wc-select", id);
  const triggerId = `${baseId}-trigger`;
  const listboxId = `${baseId}-listbox`;
  const labelId = label ? `${baseId}-label` : undefined;
  const descriptionId = description ? `${baseId}-description` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
  const [internal, setInternal] = useState(defaultValue ?? "");
  const currentValue = value ?? internal;
  const [open, setOpenState] = useState(false);
  const selectedIndex = options.findIndex((o) => o.value === currentValue);
  const [highlighted, setHighlighted] = useState(selectedIndex);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const typeahead = useRef<{ query: string; at: number }>({ query: "", at: 0 });

  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (next) {
      const start = selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex : selectNextIndex(options, -1, "ArrowDown");
      setHighlighted(start);
    }
    setOpenState(next);
  };
  const commit = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onValueChange?.(option.value);
    setOpenState(false);
  };
  useEffect(() => {
    if (!open || highlighted < 0) return;
    rootRef.current?.querySelector(`#${CSS.escape(`${baseId}-option-${highlighted}`)}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, highlighted, baseId]);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpenState(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault(); setOpen(true); return;
    }
    if (!open) return;
    if (event.key === "Escape") { event.preventDefault(); setOpenState(false); return; }
    if (event.key === "Tab") { setOpenState(false); return; }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      setHighlighted((current) => selectNextIndex(options, current, event.key));
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); commit(highlighted); return;
    }
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = Date.now();
      const query = now - typeahead.current.at < 700
        ? typeahead.current.query + event.key : event.key;
      typeahead.current = { query, at: now };
      const states = options.map((o) => ({ disabled: o.disabled, label: o.label }));
      const index = dropdownMenuTypeaheadIndex(states, highlighted, query);
      if (index !== highlighted) setHighlighted(index);
    }
  };

  let lastGroup: string | undefined;
  return (
    <div {...props} ref={rootRef} id={id} className={selectClassName(size, className)}
      data-state={open ? "open" : "closed"} data-disabled={disabled || undefined}
      data-invalid={error ? true : undefined}>
      {label ? (
        <label className="wc-field__label" id={labelId} htmlFor={triggerId}>
          {label}
          {required ? <span className="wc-field__required" aria-hidden="true">{" *"}</span> : null}
        </label>
      ) : null}
      {description ? <p className="wc-field__description" id={descriptionId}>{description}</p> : null}
      <button type="button" id={triggerId} className={selectTriggerClassName()}
        role="combobox" aria-haspopup="listbox" aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && highlighted >= 0 ? `${baseId}-option-${highlighted}` : undefined}
        aria-labelledby={labelId ? `${labelId} ${baseId}-value` : `${baseId}-value`} aria-describedby={describedBy}
        aria-invalid={error ? true : undefined} aria-required={required || undefined}
        disabled={disabled} onClick={() => setOpen(!open)} onKeyDown={onTriggerKeyDown}>
        <span id={`${baseId}-value`} className="wc-select__value"
          data-placeholder={selectSelectedOption(options, currentValue) ? undefined : true}>
          {selectTriggerText(options, currentValue, placeholder)}
        </span>
        <span className="wc-select__chevron" aria-hidden="true">▾</span>
      </button>
      {name ? <input type="hidden" name={name} value={currentValue} /> : null}
      <div id={listboxId} role="listbox" aria-labelledby={labelId ?? triggerId}
        hidden={!open} className={selectContentClassName()}>
        {options.map((option, index) => {
          const group = option.group && option.group !== lastGroup ? option.group : undefined;
          lastGroup = option.group;
          return (
            <div key={option.value} className={option.group ? selectGroupClassName() : undefined}
              role={option.group ? "group" : "presentation"} aria-label={option.group}>
              {group ? <div className="wc-select__group-label" aria-hidden="true">{group}</div> : null}
              <div id={`${baseId}-option-${index}`} role="option"
                aria-selected={option.value === currentValue}
                aria-disabled={option.disabled || undefined}
                data-highlighted={index === highlighted || undefined}
                className={selectOptionClassName()}
                onMouseEnter={() => { if (!option.disabled) setHighlighted(index); }}
                onClick={() => commit(index)}>
                <span className="wc-select__check" aria-hidden="true">
                  {option.value === currentValue ? "✓" : ""}
                </span>
                {option.label}
              </div>
            </div>
          );
        })}
      </div>
      {error ? <p className="wc-field__error" id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}

/* ---------------------------------- Table --------------------------------- */

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  size?: TableSize;
  striped?: boolean;
  caption?: ReactNode;
  children?: ReactNode;
}
/** Native table in a horizontal-scroll wrapper; caption names the data. */
export const Table = /*#__PURE__*/ forwardRef<HTMLTableElement, TableProps>(function Table(
  { size = "md", striped, caption, className, children, ...props }, ref,
) {
  return (
    <div className={tableWrapperClassName()}
      role={typeof caption === "string" ? "region" : undefined}
      aria-label={typeof caption === "string" ? caption : undefined}
      tabIndex={typeof caption === "string" ? 0 : undefined}>
      <table {...props} ref={ref} className={tableClassName(size, striped, className)}
        data-size={size} data-striped={striped || undefined}>
        {caption ? <caption className={tableCaptionClassName()}>{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
});

export interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> { children?: ReactNode }
export const TableCaption = /*#__PURE__*/ forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  function TableCaption({ className, children, ...props }, ref) {
    return <caption {...props} ref={ref} className={tableCaptionClassName(className)}>{children}</caption>;
  },
);

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> { children?: ReactNode }
export const TableHeader = /*#__PURE__*/ forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  function TableHeader({ className, children, ...props }, ref) {
    return <thead {...props} ref={ref} className={tableHeaderClassName(className)}>{children}</thead>;
  },
);

export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> { children?: ReactNode }
export const TableBody = /*#__PURE__*/ forwardRef<HTMLTableSectionElement, TableBodyProps>(
  function TableBody({ className, children, ...props }, ref) {
    return <tbody {...props} ref={ref} className={tableBodyClassName(className)}>{children}</tbody>;
  },
);

export interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> { children?: ReactNode }
export const TableFooter = /*#__PURE__*/ forwardRef<HTMLTableSectionElement, TableFooterProps>(
  function TableFooter({ className, children, ...props }, ref) {
    return <tfoot {...props} ref={ref} className={tableFooterClassName(className)}>{children}</tfoot>;
  },
);

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  children?: ReactNode;
}
export const TableRow = /*#__PURE__*/ forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { selected, className, children, ...props }, ref,
) {
  return (
    <tr {...props} ref={ref} className={tableRowClassName(className)}
      data-selected={selected || undefined}>
      {children}
    </tr>
  );
});

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** Current sort direction for this column; renders a sort button. */
  sortDirection?: TableSortDirection;
  onSortChange?: (direction: TableSortDirection) => void;
  children?: ReactNode;
}
export const TableHead = /*#__PURE__*/ forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { sortDirection, onSortChange, scope = "col", className, children, ...props }, ref,
) {
  const sortable = sortDirection !== undefined || onSortChange !== undefined;
  return (
    <th {...props} ref={ref} scope={scope} className={tableHeadClassName(className)}
      aria-sort={tableAriaSort(sortDirection)}>
      {sortable ? (
        <button type="button" className="wc-table__sort"
          aria-label={typeof children === "string"
            ? `Sort by ${children}${sortDirection && sortDirection !== "none" ? `, currently ${sortDirection}` : ""}`
            : undefined}
          onClick={() => onSortChange?.(tableNextSortDirection(sortDirection))}>
          {children}
          <span aria-hidden="true">
            {sortDirection === "ascending" ? "↑" : sortDirection === "descending" ? "↓" : "↕"}
          </span>
        </button>
      ) : children}
    </th>
  );
});

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> { children?: ReactNode }
export const TableCell = /*#__PURE__*/ forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { className, children, ...props }, ref,
) {
  return <td {...props} ref={ref} className={tableCellClassName(className)}>{children}</td>;
});

/* ------------------------------- Pagination ------------------------------- */

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  size?: PaginationSize;
  children?: ReactNode;
}
/** Nav landmark of page controls; build items from paginationRange. */
export const Pagination = /*#__PURE__*/ forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { size = "md", className, children, "aria-label": ariaLabel = "Pagination", ...props }, ref,
) {
  return (
    <nav {...props} ref={ref} aria-label={ariaLabel}
      className={paginationClassName(size, className)} data-size={size}>
      {children}
    </nav>
  );
});

export interface PaginationContentProps extends HTMLAttributes<HTMLUListElement> { children?: ReactNode }
export const PaginationContent = /*#__PURE__*/ forwardRef<HTMLUListElement, PaginationContentProps>(
  function PaginationContent({ className, children, ...props }, ref) {
    return <ul {...props} ref={ref} className={paginationContentClassName(className)}>{children}</ul>;
  },
);

export interface PaginationItemProps extends HTMLAttributes<HTMLLIElement> { children?: ReactNode }
export const PaginationItem = /*#__PURE__*/ forwardRef<HTMLLIElement, PaginationItemProps>(
  function PaginationItem({ className, children, ...props }, ref) {
    return <li {...props} ref={ref} className={paginationItemClassName(className)}>{children}</li>;
  },
);

export interface PaginationLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> {
  page?: number;
  current?: boolean;
  disabled?: boolean;
  onPageChange?: (page: number) => void;
  children?: ReactNode;
}
/** Page control: a link when href is given, otherwise a button firing onPageChange. */
export function PaginationLink({
  page, current, disabled, onPageChange, href, className, children,
  "aria-label": ariaLabel, target, rel, ...props
}: PaginationLinkProps) {
  const label = ariaLabel ?? (page !== undefined ? paginationPageLabel(page, current) : undefined);
  if (href && !disabled) {
    return (
      <a {...props} href={safeHref(href)} target={target} rel={safeTargetRel(target, rel)}
        className={paginationLinkClassName(className)}
        aria-label={label} aria-current={current ? "page" : undefined}>
        {children ?? page}
      </a>
    );
  }
  return (
    <button {...(props as ButtonHTMLAttributes<HTMLButtonElement>)} type="button" className={paginationLinkClassName(className)}
      aria-label={label} aria-current={current ? "page" : undefined} disabled={disabled}
      onClick={() => { if (page !== undefined && !disabled) onPageChange?.(page); }}>
      {children ?? page}
    </button>
  );
}

export interface PaginationPreviousProps extends Omit<PaginationLinkProps, "page" | "children"> {
  page?: number;
  totalPages?: number;
  children?: ReactNode;
}
export function PaginationPrevious({
  page = 1, totalPages, children, "aria-label": ariaLabel = "Previous page", ...props
}: PaginationPreviousProps) {
  const target = clampPaginationPage(page - 1, totalPages);
  return (
    <PaginationLink {...props} page={target} aria-label={ariaLabel}
      disabled={props.disabled ?? page <= 1}>
      <span aria-hidden="true">‹</span> {children ?? "Previous"}
    </PaginationLink>
  );
}

export interface PaginationNextProps extends Omit<PaginationLinkProps, "page" | "children"> {
  page?: number;
  totalPages?: number;
  children?: ReactNode;
}
export function PaginationNext({
  page = 1, totalPages, children, "aria-label": ariaLabel = "Next page", ...props
}: PaginationNextProps) {
  const target = clampPaginationPage(page + 1, totalPages);
  return (
    <PaginationLink {...props} page={target} aria-label={ariaLabel}
      disabled={props.disabled ?? (totalPages !== undefined && page >= totalPages)}>
      {children ?? "Next"} <span aria-hidden="true">›</span>
    </PaginationLink>
  );
}

export type PaginationEllipsisProps = HTMLAttributes<HTMLSpanElement>;
export const PaginationEllipsis = /*#__PURE__*/ forwardRef<HTMLSpanElement, PaginationEllipsisProps>(
  function PaginationEllipsis({ className, ...props }, ref) {
    return (
      <span {...props} ref={ref} aria-hidden="true"
        className={paginationEllipsisClassName(className)}>…</span>
    );
  },
);

/* ------------------------------- ScrollArea ------------------------------- */

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the scrollable region (required for keyboard users). */
  label: string;
  orientation?: ScrollAreaOrientation;
  maxHeight?: CSSProperties["maxHeight"];
  maxWidth?: CSSProperties["maxWidth"];
  children?: ReactNode;
}
/** Labelled, keyboard-focusable native scroll region with a styled scrollbar. */
export const ScrollArea = /*#__PURE__*/ forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { label, orientation = "vertical", maxHeight, maxWidth, className, style, children, ...props }, ref,
) {
  return (
    <div {...props} className={scrollAreaClassName(orientation, className)}
      data-orientation={orientation} style={{ maxHeight, maxWidth, ...style }}>
      <div ref={ref} role="region" aria-label={label} tabIndex={0}
        className={scrollAreaViewportClassName()} style={{ maxHeight, maxWidth }}>
        {children}
      </div>
    </div>
  );
});
