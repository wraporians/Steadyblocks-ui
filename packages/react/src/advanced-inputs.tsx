import {
  Fragment, forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState,
} from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from "react";
import {
  addCalendarMonths, calendarClassName, calendarDateLabel, calendarDayClassName,
  calendarKeyboardTarget, calendarMonthGrid, calendarMonthLabel, calendarMonthOf,
  calendarWeekdayNames, carouselCanGoNext, carouselCanGoPrevious, carouselClassName,
  carouselIndex, carouselNextIndex, carouselPreviousIndex, carouselSlideClassName,
  carouselSlideLabel, comboboxClassName, comboboxInputClassName,
  comboboxListboxClassName, comboboxNextIndex, comboboxOptionClassName,
  comboboxSelectedOption, comboboxStatusText, commandClassName, commandGroups,
  commandItemClassName, commandNextIndex, filterComboboxOptions, filterCommandItems,
  isCalendarDate, isCalendarDateDisabled, resizePanels, resizableClassName,
  resizableHandleClassName, resizableHandleLabel, resizableKeyboardDelta,
  resizablePanelClassName, resizableSizes, resizableValueText,
  sanitizeCarouselAutoPlay,
} from "@wrapcraft/core";
import type {
  CalendarDate, CalendarMonth, CarouselItemData, ComboboxOption, CommandItemData,
  ResizableDirection, ResizablePanelData,
} from "@wrapcraft/core";

const useBaseId = (id: string | undefined, prefix: string) => {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
};
const todayString = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/* --------------------------------- Calendar --------------------------------- */

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  label?: string;
  value?: CalendarDate;
  defaultValue?: CalendarDate;
  onValueChange?: (value: CalendarDate) => void;
  month?: CalendarMonth;
  defaultMonth?: CalendarMonth;
  onMonthChange?: (month: CalendarMonth) => void;
  min?: CalendarDate;
  max?: CalendarDate;
  disabledDates?: CalendarDate[];
  weekStartsOn?: 0 | 1;
  locale?: string;
  disabled?: boolean;
}
/** Month grid date picker: role=grid, roving tabindex, full keyboard model. */
export const Calendar = /*#__PURE__*/ forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  { label = "Choose a date", value, defaultValue, onValueChange, month, defaultMonth,
    onMonthChange, min, max, disabledDates, weekStartsOn = 1, locale = "en",
    disabled, id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "wc-calendar");
  const [internalValue, setInternalValue] = useState<CalendarDate | undefined>(defaultValue);
  const selected = value ?? internalValue;
  const [internalMonth, setInternalMonth] = useState<CalendarMonth>(
    defaultMonth ?? calendarMonthOf(defaultValue ?? value));
  const visibleMonth = month ?? internalMonth;
  const today = todayString();
  const [focused, setFocused] = useState<CalendarDate>(
    selected && isCalendarDate(selected) ? selected : `${visibleMonth}-01`);
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const focusPending = useRef(false);
  const constraints = { min, max, disabledDates };
  const weeks = useMemo(
    () => calendarMonthGrid(visibleMonth, weekStartsOn), [visibleMonth, weekStartsOn]);
  const weekdays = calendarWeekdayNames(weekStartsOn, locale);
  const monthLabel = calendarMonthLabel(visibleMonth, locale);

  const setMonth = useCallback((next: CalendarMonth) => {
    if (month === undefined) setInternalMonth(next);
    onMonthChange?.(next);
  }, [month, onMonthChange]);
  const select = (date: CalendarDate) => {
    if (disabled || isCalendarDateDisabled(date, constraints)) return;
    if (value === undefined) setInternalValue(date);
    setFocused(date);
    if (calendarMonthOf(date) !== visibleMonth) setMonth(calendarMonthOf(date));
    onValueChange?.(date);
  };
  useEffect(() => {
    if (focusPending.current) {
      focusPending.current = false;
      dayRefs.current.get(focused)?.focus();
    }
  }, [focused, visibleMonth]);
  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, date: CalendarDate) => {
    const target = calendarKeyboardTarget(date, event.key, event.shiftKey, weekStartsOn);
    if (!target) return;
    event.preventDefault();
    focusPending.current = true;
    setFocused(target);
    if (calendarMonthOf(target) !== visibleMonth) setMonth(calendarMonthOf(target));
  };
  const tabbable = weeks.flat().some((d) => d.date === focused) ? focused
    : selected && calendarMonthOf(selected) === visibleMonth ? selected
      : weeks.flat().find((d) => d.inMonth)?.date;
  return (
    <div {...props} ref={ref} id={id} data-disabled={disabled || undefined}
      className={calendarClassName(className)}>
      <div className="wc-calendar__header">
        <button type="button" className="wc-calendar__nav" disabled={disabled}
          aria-label="Previous month"
          onClick={() => setMonth(addCalendarMonths(visibleMonth, -1))}>‹</button>
        <p id={`${baseId}-month`} className="wc-calendar__month" aria-live="polite">
          {monthLabel}
        </p>
        <button type="button" className="wc-calendar__nav" disabled={disabled}
          aria-label="Next month"
          onClick={() => setMonth(addCalendarMonths(visibleMonth, 1))}>›</button>
      </div>
      <div role="grid" aria-label={`${label}, ${monthLabel}`} className="wc-calendar__grid">
        <div role="row" className="wc-calendar__row">
          {weekdays.map((name) => (
            <span key={name} role="columnheader" className="wc-calendar__weekday">{name}</span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0].date} role="row" className="wc-calendar__row">
            {week.map((day) => {
              const isSelected = day.date === selected;
              const isDisabled = Boolean(disabled) || isCalendarDateDisabled(day.date, constraints);
              return (
                <span key={day.date} role="gridcell" aria-selected={isSelected}
                  className="wc-calendar__cell">
                  <button type="button"
                    ref={(el) => {
                      if (el) dayRefs.current.set(day.date, el);
                      else dayRefs.current.delete(day.date);
                    }}
                    className={calendarDayClassName()}
                    aria-label={isDisabled && !disabled
                      ? `${calendarDateLabel(day.date, locale)}, unavailable`
                      : calendarDateLabel(day.date, locale)}
                    aria-disabled={isDisabled && !disabled ? true : undefined}
                    aria-current={day.date === today ? "date" : undefined}
                    data-selected={isSelected || undefined}
                    data-outside-month={!day.inMonth || undefined}
                    data-today={day.date === today || undefined}
                    disabled={disabled}
                    tabIndex={day.date === tabbable ? 0 : -1}
                    onFocus={() => setFocused(day.date)}
                    onKeyDown={(event) => onDayKeyDown(event, day.date)}
                    onClick={() => select(day.date)}>
                    {day.day}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {selected ? (
        <p className="wc-calendar__selected">
          Selected: {calendarDateLabel(selected, locale)}
        </p>
      ) : null}
    </div>
  );
});

/* --------------------------------- Carousel --------------------------------- */

export interface CarouselProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  label: string;
  items: CarouselItemData[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  loop?: boolean;
  /** Autoplay interval ms (opt-in, pausable, clamped 3000-30000). */
  autoPlay?: number;
  renderItem?: (item: CarouselItemData, index: number) => ReactNode;
  children?: ReactNode;
}
/** One visible slide, prev/next + roving dot controls, polite status. */
export const Carousel = /*#__PURE__*/ forwardRef<HTMLDivElement, CarouselProps>(function Carousel(
  { label, items, index, defaultIndex = 0, onIndexChange, loop = false, autoPlay,
    renderItem, id, className, children, ...props }, ref,
) {
  const [internal, setInternal] = useState(defaultIndex);
  const count = items.length;
  const current = carouselIndex(index ?? internal, count, loop);
  const interval = sanitizeCarouselAutoPlay(autoPlay);
  const [paused, setPaused] = useState(false);
  const [hoverFocusPaused, setHoverFocusPaused] = useState(false);
  const dotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const goTo = useCallback((next: number) => {
    const target = carouselIndex(next, count, loop);
    if (index === undefined) setInternal(target);
    onIndexChange?.(target);
  }, [count, loop, index, onIndexChange]);
  useEffect(() => {
    if (!interval || paused || hoverFocusPaused || count < 2) return undefined;
    if (typeof window !== "undefined"
      && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(
      () => goTo(carouselNextIndex(current, count, true)), interval);
    return () => window.clearInterval(timer);
  }, [interval, paused, hoverFocusPaused, count, current, goTo]);
  const onDotKeyDown = (event: KeyboardEvent<HTMLButtonElement>, dot: number) => {
    let target: number | null = null;
    if (event.key === "ArrowRight") target = carouselNextIndex(dot, count, true);
    else if (event.key === "ArrowLeft") target = carouselPreviousIndex(dot, count, true);
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = count - 1;
    if (target === null) return;
    event.preventDefault();
    goTo(target);
    dotRefs.current[target]?.focus();
  };
  const slide = items[current];
  return (
    <div {...props} ref={ref} id={id} role="region" aria-roledescription="carousel"
      aria-label={label} data-index={current} className={carouselClassName(className)}
      onMouseEnter={() => setHoverFocusPaused(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setHoverFocusPaused(false);
      }}
      onFocus={() => setHoverFocusPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHoverFocusPaused(false);
        }
      }}>
      <div className="wc-carousel__viewport">
        {items.map((item, i) => (
          <div key={item.id} role="group" aria-roledescription="slide"
            aria-label={carouselSlideLabel(i, count, item.title)}
            hidden={i !== current || undefined} className={carouselSlideClassName()}>
            {renderItem ? renderItem(item, i) : (
              <>
                <p className="wc-carousel__slide-title">{item.title}</p>
                {item.description
                  ? <p className="wc-carousel__slide-description">{item.description}</p>
                  : null}
              </>
            )}
          </div>
        ))}
        {children}
      </div>
      <div className="wc-carousel__controls">
        <button type="button" className="wc-carousel__button"
          aria-label="Previous slide"
          disabled={!carouselCanGoPrevious(current, count, loop)}
          onClick={() => goTo(carouselPreviousIndex(current, count, loop))}>
          ‹ Previous
        </button>
        <button type="button" className="wc-carousel__button" aria-label="Next slide"
          disabled={!carouselCanGoNext(current, count, loop)}
          onClick={() => goTo(carouselNextIndex(current, count, loop))}>
          Next ›
        </button>
        {interval ? (
          <button type="button" className="wc-carousel__button" aria-pressed={paused}
            onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
        <span className="wc-carousel__dots" role="group" aria-label="Choose slide">
          {items.map((item, i) => (
            <button key={item.id} type="button" className="wc-carousel__dot"
              data-carousel-dot={i}
              ref={(el) => { dotRefs.current[i] = el; }}
              aria-label={`Go to ${carouselSlideLabel(i, count, item.title)}`}
              aria-current={i === current ? "true" : undefined}
              tabIndex={i === current ? 0 : -1}
              onKeyDown={(event) => onDotKeyDown(event, i)}
              onClick={() => goTo(i)}>
              {i + 1}
            </button>
          ))}
        </span>
      </div>
      <p className="wc-carousel__status" aria-live="polite">
        {slide ? carouselSlideLabel(current, count, slide.title) : "No slides"}
      </p>
    </div>
  );
});

/* --------------------------------- Combobox --------------------------------- */

export interface ComboboxProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  label: string;
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  emptyText?: string;
  name?: string;
}
/** Filterable single-select: combobox input + listbox, aria-activedescendant. */
export const Combobox = /*#__PURE__*/ forwardRef<HTMLDivElement, ComboboxProps>(function Combobox(
  { label, options, value, defaultValue, onValueChange, placeholder = "Type to search",
    description, error, required, disabled, emptyText = "No options match",
    name, id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "wc-combobox");
  const inputId = `${baseId}-input`;
  const listboxId = `${baseId}-listbox`;
  const [internal, setInternal] = useState(defaultValue ?? "");
  const currentValue = value ?? internal;
  const selected = comboboxSelectedOption(options, currentValue);
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const filtered = useMemo(
    () => filterComboboxOptions(options, query ?? ""), [options, query]);
  const inputValue = query ?? selected?.label ?? "";
  const describedBy = [description ? `${baseId}-description` : null,
    error ? `${baseId}-error` : null].filter(Boolean).join(" ") || undefined;

  const commit = (option: ComboboxOption | undefined) => {
    if (!option || option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onValueChange?.(option.value);
    setQuery(null);
    setOpen(false);
  };
  const openWith = (nextQuery: string) => {
    const next = filterComboboxOptions(options, nextQuery);
    setHighlighted(comboboxNextIndex(next, -1, "ArrowDown"));
    setOpen(true);
  };
  useEffect(() => {
    if (!open || highlighted < 0) return;
    rootRef.current?.querySelector(`#${CSS.escape(`${baseId}-option-${highlighted}`)}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, highlighted, baseId]);
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false); setQuery(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);
  let lastGroup: string | undefined;
  return (
    <div {...props} ref={(el) => {
      rootRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
    }} id={id} data-state={open ? "open" : "closed"}
      data-disabled={disabled || undefined} data-invalid={error ? true : undefined}
      className={comboboxClassName(className)}>
      <label className="wc-combobox__label" htmlFor={inputId}>
        {label}{required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {description
        ? <p className="wc-combobox__description" id={`${baseId}-description`}>{description}</p>
        : null}
      <div className="wc-combobox__control">
        <input id={inputId} className={comboboxInputClassName()} type="text"
          role="combobox" aria-expanded={open} aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={open && highlighted >= 0
            ? `${baseId}-option-${highlighted}` : undefined}
          aria-describedby={describedBy} aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          placeholder={placeholder} disabled={disabled} value={inputValue}
          autoComplete="off"
          onChange={(event) => { setQuery(event.target.value); openWith(event.target.value); }}
          onFocus={() => { if (!disabled) openWith(query ?? ""); }}
          onKeyDown={(event) => {
            if (disabled) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) openWith(query ?? "");
              else setHighlighted(comboboxNextIndex(filtered, highlighted, event.key));
            } else if (open && (event.key === "Home" || event.key === "End")) {
              event.preventDefault();
              setHighlighted(comboboxNextIndex(filtered, highlighted, event.key));
            } else if (open && event.key === "Enter") {
              event.preventDefault(); commit(filtered[highlighted]);
            } else if (event.key === "Escape") {
              setOpen(false); setQuery(null);
            } else if (event.key === "Tab") {
              setOpen(false); setQuery(null);
            }
          }} />
        {currentValue && !disabled ? (
          <button type="button" className="wc-combobox__clear"
            aria-label={`Clear ${label}`}
            onClick={() => {
              if (value === undefined) setInternal("");
              onValueChange?.("");
              setQuery(null);
              // Clear unmounts itself; keep focus on the combobox input.
              document.getElementById(inputId)?.focus();
            }}>Clear</button>
        ) : null}
      </div>
      {name ? <input type="hidden" name={name} value={currentValue} /> : null}
      <ul id={listboxId} role="listbox" aria-label={label}
        hidden={!open || undefined} className={comboboxListboxClassName()}>
        {filtered.length === 0 ? (
          <li className="wc-combobox__empty" role="presentation">{emptyText}</li>
        ) : filtered.map((option, i) => {
          const group = option.group && option.group !== lastGroup ? option.group : undefined;
          lastGroup = option.group;
          return (
            <li key={option.value} role="presentation">
              {group ? (
                <div className="wc-combobox__group-label" aria-hidden="true">{group}</div>
              ) : null}
              <div id={`${baseId}-option-${i}`} role="option"
                aria-selected={option.value === currentValue}
                aria-disabled={option.disabled || undefined}
                data-highlighted={i === highlighted || undefined}
                className={comboboxOptionClassName()}
                onMouseDown={(event) => { event.preventDefault(); commit(option); }}
                onMouseEnter={() => { if (!option.disabled) setHighlighted(i); }}>
                <span>{option.value === currentValue ? "✓ " : ""}{option.label}</span>
                {option.description ? (
                  <span className="wc-combobox__option-description">{option.description}</span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="wc-combobox__status" aria-live="polite">
        {open ? comboboxStatusText(filtered.length) : ""}
      </p>
      {error ? <p className="wc-combobox__error" id={`${baseId}-error`} role="alert">{error}</p> : null}
    </div>
  );
});

/* ---------------------------------- Command ---------------------------------- */

export interface CommandProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  title: string;
  items: CommandItemData[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItemData) => void;
  triggerLabel?: string;
  placeholder?: string;
  emptyText?: string;
  /** Enable Cmd/Ctrl+K to open. */
  shortcut?: boolean;
}
/** Command palette: modal dialog + combobox search + listbox of commands. */
export const Command = /*#__PURE__*/ forwardRef<HTMLDivElement, CommandProps>(function Command(
  { title, items, open, defaultOpen = false, onOpenChange, onSelect, triggerLabel,
    placeholder = "Type a command or search", emptyText = "No commands match",
    shortcut = false, id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "wc-command");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(-1);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const filtered = useMemo(() => filterCommandItems(items, query), [items, query]);
  const setOpen = useCallback((next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
    if (!next) { setQuery(""); triggerRef.current?.focus(); }
  }, [open, onOpenChange]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      setHighlighted(commandNextIndex(filterCommandItems(items, ""), -1, "ArrowDown"));
      inputRef.current?.focus();
    } else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen, items]);
  useEffect(() => {
    if (!shortcut) return undefined;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut, setOpen]);
  useEffect(() => {
    if (!isOpen || highlighted < 0) return;
    dialogRef.current?.querySelector(`#${CSS.escape(`${baseId}-item-${highlighted}`)}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [isOpen, highlighted, baseId]);
  const choose = (item: CommandItemData | undefined) => {
    if (!item || item.disabled) return;
    onSelect?.(item);
    setOpen(false);
  };
  const flatIndex = (item: CommandItemData) => filtered.indexOf(item);
  return (
    <div {...props} ref={ref} id={id} className={className}>
      {triggerLabel ? (
        <button type="button" ref={triggerRef} className="wc-command-trigger"
          aria-haspopup="dialog" aria-expanded={isOpen}
          aria-keyshortcuts={shortcut ? "Meta+K Control+K" : undefined}
          onClick={() => setOpen(true)}>
          {triggerLabel}{shortcut ? <span aria-hidden="true"> ⌘K</span> : null}
        </button>
      ) : null}
      <dialog ref={dialogRef} className={commandClassName()}
        aria-labelledby={`${baseId}-title`}
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}>
        <div className="wc-command__body">
          <p id={`${baseId}-title`} className="wc-command__title">{title}</p>
          <input ref={inputRef} className="wc-command__input" type="text"
            role="combobox" aria-expanded={isOpen} aria-controls={`${baseId}-listbox`}
            aria-autocomplete="list" aria-label={title}
            aria-activedescendant={highlighted >= 0
              ? `${baseId}-item-${highlighted}` : undefined}
            placeholder={placeholder} value={query} autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              setHighlighted(commandNextIndex(
                filterCommandItems(items, event.target.value), -1, "ArrowDown"));
            }}
            onKeyDown={(event) => {
              if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
                event.preventDefault();
                setHighlighted(commandNextIndex(filtered, highlighted, event.key));
              } else if (event.key === "Enter") {
                event.preventDefault(); choose(filtered[highlighted]);
              } else if (event.key === "Escape") {
                event.preventDefault(); setOpen(false);
              }
            }} />
          <ul id={`${baseId}-listbox`} role="listbox" aria-label={title}
            className="wc-command__listbox">
            {filtered.length === 0 ? (
              <li className="wc-command__empty" role="presentation">{emptyText}</li>
            ) : commandGroups(filtered).map((group) => (
              <li key={group.group ?? "commands"} role={group.group ? "group" : "presentation"}
                aria-label={group.group}>
                {group.group ? (
                  <div className="wc-command__group-label" aria-hidden="true">{group.group}</div>
                ) : null}
                {group.items.map((item) => {
                  const i = flatIndex(item);
                  return (
                    <div key={item.id} id={`${baseId}-item-${i}`} role="option"
                      aria-selected={i === highlighted}
                      aria-disabled={item.disabled || undefined}
                      data-highlighted={i === highlighted || undefined}
                      className={commandItemClassName()}
                      onMouseDown={(event) => { event.preventDefault(); choose(item); }}
                      onMouseEnter={() => { if (!item.disabled) setHighlighted(i); }}>
                      <span className="wc-command__item-text">
                        <span>{item.label}</span>
                        {item.description ? (
                          <span className="wc-command__item-description">{item.description}</span>
                        ) : null}
                      </span>
                      {item.shortcut ? (
                        <span className="wc-command__shortcut" aria-hidden="true">{item.shortcut}</span>
                      ) : null}
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
          <p className="wc-command__status" aria-live="polite">
            {isOpen ? comboboxStatusText(filtered.length) : ""}
          </p>
          <button type="button" className="wc-command__close"
            onClick={() => setOpen(false)}>Close</button>
        </div>
      </dialog>
    </div>
  );
});

/* --------------------------------- Resizable --------------------------------- */

export interface ResizableProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  label: string;
  panels: ResizablePanelData[];
  direction?: ResizableDirection;
  sizes?: number[];
  defaultSizes?: number[];
  onSizesChange?: (sizes: number[]) => void;
  renderPanel?: (panel: ResizablePanelData, index: number) => ReactNode;
}
/** Split panels with focusable separator handles (drag + keyboard, aria-valuenow). */
export const Resizable = /*#__PURE__*/ forwardRef<HTMLDivElement, ResizableProps>(function Resizable(
  { label, panels, direction = "horizontal", sizes, defaultSizes, onSizesChange,
    renderPanel, id, className, style, ...props }, ref,
) {
  const [internal, setInternal] = useState<number[]>(
    () => resizableSizes(panels, defaultSizes));
  const current = resizableSizes(panels, sizes ?? internal);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(-1);
  const apply = useCallback((next: number[]) => {
    if (sizes === undefined) setInternal(next);
    onSizesChange?.(next);
  }, [sizes, onSizesChange]);
  const move = (handle: number, delta: number | "min" | "max") => {
    const amount = delta === "min" ? -100 : delta === "max" ? 100 : delta;
    apply(resizePanels(panels, current, handle, amount));
  };
  const onHandlePointerDown = (event: PointerEvent<HTMLDivElement>, handle: number) => {
    const root = rootRef.current;
    if (!root) return;
    event.preventDefault();
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    setDragging(handle);
    const rect = root.getBoundingClientRect();
    const total = direction === "horizontal" ? rect.width : rect.height;
    const start = direction === "horizontal" ? event.clientX : event.clientY;
    const startSizes = current;
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      const pos = direction === "horizontal" ? moveEvent.clientX : moveEvent.clientY;
      const delta = total > 0 ? ((pos - start) / total) * 100 : 0;
      apply(resizePanels(panels, startSizes, handle, delta));
    };
    const onUp = () => {
      setDragging(-1);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  };
  return (
    <div {...props} ref={(el) => {
      rootRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
    }} id={id} role="group" aria-label={label} data-direction={direction}
      className={resizableClassName(direction, className)} style={style}>
      {panels.map((panel, i) => (
        <Fragment key={panel.id}>
          <section aria-label={panel.label}
            className={resizablePanelClassName()}
            style={{ flexBasis: `${current[i]}%`, flexGrow: 0, flexShrink: 1 }}>
            {renderPanel ? renderPanel(panel, i) : (
              <>
                <p className="wc-resizable__panel-title">{panel.label}</p>
                {panel.description
                  ? <p className="wc-resizable__panel-description">{panel.description}</p>
                  : null}
              </>
            )}
          </section>
          {i < panels.length - 1 ? (
            <div key={`${panel.id}-handle`} role="separator" tabIndex={0}
              aria-orientation={direction === "horizontal" ? "vertical" : "horizontal"}
              aria-label={resizableHandleLabel(panel)}
              aria-valuenow={Math.round(current[i])}
              aria-valuemin={panel.minSize ?? 5}
              aria-valuemax={panel.maxSize ?? 95}
              aria-valuetext={resizableValueText(panel, current[i])}
              data-dragging={dragging === i || undefined}
              className={resizableHandleClassName()}
              onPointerDown={(event) => onHandlePointerDown(event, i)}
              onKeyDown={(event) => {
                const delta = resizableKeyboardDelta(event.key, direction);
                if (delta === null) return;
                event.preventDefault(); move(i, delta);
              }} />
          ) : null}
        </Fragment>
      ))}
    </div>
  );
});
export const ResizablePanelGroup = Resizable;
