import { createContext, forwardRef, useContext, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import {
  accordionClassName, accordionContentClassName, accordionItemClassName, accordionOpenValues,
  accordionTriggerClassName, alertClassName, alertIcon, alertRole, collapsibleClassName,
  collapsibleContentClassName, collapsibleTriggerClassName, nextAccordionValue, nextTabValue,
  tabsClassName, tabsContentClassName, tabsListClassName, tabsTriggerClassName, toggleClassName,
} from "@wrapcraft/core";
import type {
  AccordionType, AlertVariant, TabLike, TabsActivationMode, TabsOrientation, ToggleSize, ToggleVariant,
} from "@wrapcraft/core";

const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "-");
function useBaseId(prefix: string, id?: string): string {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
}

/* ---------------------------------- Alert --------------------------------- */

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  /** Visible title naming what happened. Required unless AlertTitle is a child. */
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}
/** Live-region message: warning/danger role=alert, info/success role=status. */
export const Alert = /*#__PURE__*/ forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant = "info", title, description, className, children, ...props }, ref,
) {
  return (
    <div {...props} ref={ref} role={alertRole(variant)} className={alertClassName(variant, className)} data-variant={variant}>
      <span className="wc-alert__icon" aria-hidden="true">{alertIcon(variant)}</span>
      <div className="wc-alert__body">
        {title ? <p className="wc-alert__title">{title}</p> : null}
        {description ? <p className="wc-alert__description">{description}</p> : null}
        {children}
      </div>
    </div>
  );
});

export interface AlertTitleProps extends HTMLAttributes<HTMLParagraphElement> { children?: ReactNode }
export const AlertTitle = /*#__PURE__*/ forwardRef<HTMLParagraphElement, AlertTitleProps>(function AlertTitle(
  { className, ...props }, ref,
) {
  return <p {...props} ref={ref} className={["wc-alert__title", className].filter(Boolean).join(" ")} />;
});

export interface AlertDescriptionProps extends HTMLAttributes<HTMLParagraphElement> { children?: ReactNode }
export const AlertDescription = /*#__PURE__*/ forwardRef<HTMLParagraphElement, AlertDescriptionProps>(function AlertDescription(
  { className, ...props }, ref,
) {
  return <p {...props} ref={ref} className={["wc-alert__description", className].filter(Boolean).join(" ")} />;
});

/* -------------------------------- Accordion ------------------------------- */

interface AccordionContextValue {
  openValues: string[];
  disabled?: boolean;
  headingLevel: 2 | 3 | 4 | 5 | 6;
  baseId: string;
  toggle: (value: string) => void;
}
const AccordionContext = /*#__PURE__*/ createContext<AccordionContextValue | null>(null);

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  type?: AccordionType;
  /** Single: one value. Multiple: list of open values. */
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[] | undefined) => void;
  /** Single only: allow closing the open item. Default true. */
  collapsible?: boolean;
  disabled?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  children?: ReactNode;
}
export function Accordion({
  type = "single", value, defaultValue, onValueChange, collapsible = true,
  disabled, headingLevel = 3, id, className, children, onKeyDown, ...props
}: AccordionProps) {
  const baseId = useBaseId("wc-accordion", id);
  const [internal, setInternal] = useState<string | string[] | undefined>(defaultValue);
  const current = value ?? internal;
  const toggle = (item: string) => {
    const next = nextAccordionValue(type, current, item, collapsible);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-wc-accordion-trigger]:not(:disabled)"),
    );
    const index = triggers.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1 || !triggers.length) return;
    event.preventDefault();
    const target =
      event.key === "Home" ? triggers[0]
      : event.key === "End" ? triggers[triggers.length - 1]
      : triggers[(index + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length];
    target.focus();
  };
  return (
    <AccordionContext.Provider
      value={{ openValues: accordionOpenValues(current), disabled, headingLevel, baseId, toggle }}
    >
      <div {...props} id={id} className={accordionClassName(className)} data-type={type} onKeyDown={handleKeyDown}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
}
const AccordionItemContext = /*#__PURE__*/ createContext<AccordionItemContextValue | null>(null);

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  children?: ReactNode;
}
export function AccordionItem({ value, disabled, className, children, ...props }: AccordionItemProps) {
  const accordion = useContext(AccordionContext);
  const itemDisabled = disabled ?? accordion?.disabled;
  const open = accordion?.openValues.includes(value) ?? false;
  const slug = sanitize(value);
  return (
    <AccordionItemContext.Provider
      value={{
        value, open, disabled: itemDisabled,
        triggerId: `${accordion?.baseId ?? "wc-accordion"}-${slug}-trigger`,
        contentId: `${accordion?.baseId ?? "wc-accordion"}-${slug}-content`,
      }}
    >
      <div {...props} className={accordionItemClassName(className)} data-state={open ? "open" : "closed"} data-disabled={itemDisabled || undefined}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  children?: ReactNode;
}
export const AccordionTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, AccordionTriggerProps>(function AccordionTrigger(
  { className, disabled, onClick, children, ...props }, ref,
) {
  const accordion = useContext(AccordionContext);
  const item = useContext(AccordionItemContext);
  const triggerDisabled = disabled ?? item?.disabled;
  const Heading = `h${accordion?.headingLevel ?? 3}` as "h3";
  return (
    <Heading className="wc-accordion__heading">
      <button
        {...props}
        ref={ref}
        type="button"
        id={item?.triggerId}
        data-wc-accordion-trigger=""
        className={accordionTriggerClassName(className)}
        aria-expanded={item?.open ?? false}
        aria-controls={item?.contentId}
        disabled={triggerDisabled}
        onClick={(event) => {
          if (item && !triggerDisabled) accordion?.toggle(item.value);
          onClick?.(event);
        }}
      >
        <span>{children}</span>
        <span className="wc-accordion__chevron" aria-hidden="true">▾</span>
      </button>
    </Heading>
  );
});

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const AccordionContent = /*#__PURE__*/ forwardRef<HTMLDivElement, AccordionContentProps>(function AccordionContent(
  { className, children, ...props }, ref,
) {
  const item = useContext(AccordionItemContext);
  return (
    <div
      {...props}
      ref={ref}
      id={item?.contentId}
      role="region"
      aria-labelledby={item?.triggerId}
      hidden={!item?.open}
      className={accordionContentClassName(className)}
      data-state={item?.open ? "open" : "closed"}
    >
      {children}
    </div>
  );
});

/* ------------------------------- Collapsible ------------------------------ */

interface CollapsibleContextValue {
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
  toggle: () => void;
}
const CollapsibleContext = /*#__PURE__*/ createContext<CollapsibleContextValue | null>(null);

export interface CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
}
export function Collapsible({
  open, defaultOpen, onOpenChange, disabled, id, className, children, ...props
}: CollapsibleProps) {
  const baseId = useBaseId("wc-collapsible", id);
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const toggle = () => {
    if (disabled) return;
    const next = !isOpen;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <CollapsibleContext.Provider
      value={{ open: isOpen, disabled, triggerId: `${baseId}-trigger`, contentId: `${baseId}-content`, toggle }}
    >
      <div {...props} id={id} className={collapsibleClassName(className)} data-state={isOpen ? "open" : "closed"} data-disabled={disabled || undefined}>
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

export interface CollapsibleTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> { children?: ReactNode }
export const CollapsibleTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(function CollapsibleTrigger(
  { className, disabled, onClick, children, ...props }, ref,
) {
  const collapsible = useContext(CollapsibleContext);
  const triggerDisabled = disabled ?? collapsible?.disabled;
  return (
    <button
      {...props}
      ref={ref}
      type="button"
      id={collapsible?.triggerId}
      className={collapsibleTriggerClassName(className)}
      aria-expanded={collapsible?.open ?? false}
      aria-controls={collapsible?.contentId}
      disabled={triggerDisabled}
      onClick={(event) => {
        if (!triggerDisabled) collapsible?.toggle();
        onClick?.(event);
      }}
    >
      <span>{children}</span>
      <span className="wc-collapsible__chevron" aria-hidden="true">▾</span>
    </button>
  );
});

export interface CollapsibleContentProps extends HTMLAttributes<HTMLDivElement> { children?: ReactNode }
export const CollapsibleContent = /*#__PURE__*/ forwardRef<HTMLDivElement, CollapsibleContentProps>(function CollapsibleContent(
  { className, children, ...props }, ref,
) {
  const collapsible = useContext(CollapsibleContext);
  return (
    <div
      {...props}
      ref={ref}
      id={collapsible?.contentId}
      role="region"
      aria-labelledby={collapsible?.triggerId}
      hidden={!collapsible?.open}
      className={collapsibleContentClassName(className)}
      data-state={collapsible?.open ? "open" : "closed"}
    >
      {children}
    </div>
  );
});

/* ---------------------------------- Tabs ---------------------------------- */

interface TabsContextValue {
  selected?: string;
  orientation: TabsOrientation;
  activationMode: TabsActivationMode;
  baseId: string;
  focused?: string;
  setFocused: (value: string) => void;
  select: (value: string) => void;
  register: (tab: TabLike) => TabLike[];
  tabs: () => TabLike[];
  focusTab: (value: string) => void;
}
const TabsContext = /*#__PURE__*/ createContext<TabsContextValue | null>(null);

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  activationMode?: TabsActivationMode;
  children?: ReactNode;
}
export function Tabs({
  value, defaultValue, onValueChange, orientation = "horizontal",
  activationMode = "automatic", id, className, children, ...props
}: TabsProps) {
  const baseId = useBaseId("wc-tabs", id);
  const [internal, setInternal] = useState(defaultValue);
  const [focused, setFocused] = useState<string | undefined>(undefined);
  const registry = useRef<TabLike[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = value ?? internal;
  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  const context: TabsContextValue = {
    selected, orientation, activationMode, baseId, focused, setFocused, select,
    register: (tab) => {
      const existing = registry.current.find((t) => t.value === tab.value);
      if (existing) existing.disabled = tab.disabled;
      else registry.current.push({ ...tab });
      return registry.current;
    },
    tabs: () => registry.current,
    focusTab: (tabValue) => {
      const el = Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-wc-tab-value]") ?? [])
        .find((node) => node.dataset.wcTabValue === tabValue);
      el?.focus();
    },
  };
  return (
    <TabsContext.Provider value={context}>
      <div {...props} ref={rootRef} id={id} className={tabsClassName(orientation, className)} data-orientation={orientation}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

/** Effective selection: explicit value, else the first enabled registered tab. */
function effectiveSelected(tabs: TabsContextValue | null, registered: TabLike[]): string | undefined {
  if (tabs?.selected !== undefined) return tabs.selected;
  return registered.find((t) => !t.disabled)?.value;
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible label naming the tab set. */
  label?: string;
  children?: ReactNode;
}
export const TabsList = /*#__PURE__*/ forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { label, className, children, ...props }, ref,
) {
  const tabs = useContext(TabsContext);
  return (
    <div
      {...props}
      ref={ref}
      role="tablist"
      aria-label={label ?? props["aria-label"]}
      aria-orientation={tabs?.orientation ?? "horizontal"}
      className={tabsListClassName(className)}
    >
      {children}
    </div>
  );
});

export interface TabsTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  children?: ReactNode;
}
export const TabsTrigger = /*#__PURE__*/ forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, className, disabled, onClick, onKeyDown, onFocus, children, ...props }, ref,
) {
  const tabs = useContext(TabsContext);
  const registered = tabs ? tabs.register({ value, disabled: Boolean(disabled) }) : [{ value, disabled: Boolean(disabled) }];
  const selected = effectiveSelected(tabs, registered) === value;
  const tabbable = (tabs?.focused ?? effectiveSelected(tabs, registered)) === value;
  const slug = sanitize(value);
  return (
    <button
      {...props}
      ref={ref}
      type="button"
      role="tab"
      id={`${tabs?.baseId ?? "wc-tabs"}-${slug}-tab`}
      data-wc-tab-value={value}
      className={tabsTriggerClassName(className)}
      aria-selected={selected}
      aria-controls={`${tabs?.baseId ?? "wc-tabs"}-${slug}-panel`}
      tabIndex={tabbable && !disabled ? 0 : -1}
      disabled={disabled}
      onFocus={(event) => { tabs?.setFocused(value); onFocus?.(event); }}
      onClick={(event) => {
        if (!disabled) tabs?.select(value);
        onClick?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!tabs || event.defaultPrevented) return;
        const next = nextTabValue(tabs.tabs(), value, event.key, tabs.orientation);
        if (!next) return;
        event.preventDefault();
        tabs.setFocused(next);
        if (tabs.activationMode === "automatic") tabs.select(next);
        tabs.focusTab(next);
      }}
    >
      {children}
    </button>
  );
});

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  children?: ReactNode;
}
export const TabsContent = /*#__PURE__*/ forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { value, className, children, ...props }, ref,
) {
  const tabs = useContext(TabsContext);
  const selected = effectiveSelected(tabs, tabs?.tabs() ?? []) === value;
  const slug = sanitize(value);
  return (
    <div
      {...props}
      ref={ref}
      role="tabpanel"
      id={`${tabs?.baseId ?? "wc-tabs"}-${slug}-panel`}
      aria-labelledby={`${tabs?.baseId ?? "wc-tabs"}-${slug}-tab`}
      tabIndex={0}
      hidden={!selected}
      className={tabsContentClassName(className)}
      data-state={selected ? "active" : "inactive"}
    >
      {children}
    </div>
  );
});

/* --------------------------------- Toggle --------------------------------- */

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  children?: ReactNode;
}
/** Pressed/unpressed command button: aria-pressed carries the state. */
export const Toggle = /*#__PURE__*/ forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { pressed, defaultPressed, onPressedChange, variant = "default", size = "md", className, disabled, onClick, children, ...props },
  ref,
) {
  const [internal, setInternal] = useState(Boolean(defaultPressed));
  const isPressed = pressed ?? internal;
  return (
    <button
      {...props}
      ref={ref}
      type="button"
      className={toggleClassName(variant, size, className)}
      data-variant={variant}
      data-size={size}
      data-state={isPressed ? "on" : "off"}
      aria-pressed={isPressed}
      disabled={disabled}
      onClick={(event) => {
        if (!disabled) {
          const next = !isPressed;
          if (pressed === undefined) setInternal(next);
          onPressedChange?.(next);
        }
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
});
