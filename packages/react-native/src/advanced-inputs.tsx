import { Fragment, forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import type {
  AccessibilityActionEvent, LayoutChangeEvent, StyleProp, ViewProps, ViewStyle,
} from "react-native";
import {
  addCalendarMonths, calendarDateLabel, calendarMonthGrid, calendarMonthLabel,
  calendarMonthOf, calendarWeekdayNames, carouselCanGoNext, carouselCanGoPrevious,
  carouselIndex, carouselNextIndex, carouselPreviousIndex, carouselSlideLabel,
  comboboxSelectedOption, comboboxStatusText, filterComboboxOptions,
  filterCommandItems, isCalendarDateDisabled, resizePanels, resizableHandleLabel,
  resizableSizes, resizableValueText, sanitizeCarouselAutoPlay,
} from "@wrapcraft/core";
import type {
  CalendarDate, CalendarMonth, CarouselItemData, ComboboxOption, CommandItemData,
  ResizableDirection, ResizablePanelData,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  advancedInputAccessibilityState, advancedInputMetrics, calendarDayColors,
} from "./logic.js";

/**
 * Advanced inputs on React Native. No DOM/CSS or ARIA: Calendar days and
 * Carousel controls are >=44dp Pressables with selected state, Combobox is a
 * TextInput filter over radio Pressables, Command is a Modal palette, and
 * Resizable handles are adjustable Pressables (increment/decrement actions)
 * with PanResponder drag. Swipe/keyboard-grid models are web-only, honestly.
 */

const todayString = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/* --------------------------------- Calendar --------------------------------- */

export interface CalendarProps extends Omit<ViewProps, "style"> {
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
  style?: StyleProp<ViewStyle>;
}
export const Calendar = /*#__PURE__*/ forwardRef<View, CalendarProps>(function Calendar(
  { label = "Choose a date", value, defaultValue, onValueChange, month, defaultMonth,
    onMonthChange, min, max, disabledDates, weekStartsOn = 1, locale = "en",
    disabled, accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internalValue, setInternalValue] = useState<CalendarDate | undefined>(defaultValue);
  const selected = value ?? internalValue;
  const [internalMonth, setInternalMonth] = useState<CalendarMonth>(
    defaultMonth ?? calendarMonthOf(defaultValue ?? value));
  const visibleMonth = month ?? internalMonth;
  const today = todayString();
  const weeks = calendarMonthGrid(visibleMonth, weekStartsOn);
  const setMonth = (next: CalendarMonth) => {
    if (month === undefined) setInternalMonth(next);
    onMonthChange?.(next);
  };
  const select = (date: CalendarDate) => {
    if (disabled || isCalendarDateDisabled(date, { min, max, disabledDates })) return;
    if (value === undefined) setInternalValue(date);
    if (calendarMonthOf(date) !== visibleMonth) setMonth(calendarMonthOf(date));
    onValueChange?.(date);
  };
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? `${label}, ${calendarMonthLabel(visibleMonth, locale)}`}
      style={[styles.calendar, {
        backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
      }, style]}>
      <View style={styles.rowBetween}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month"
          accessibilityState={{ disabled: Boolean(disabled) }} disabled={disabled}
          onPress={() => setMonth(addCalendarMonths(visibleMonth, -1))}
          style={[styles.navButton, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
          <Text style={{ color: tokens.text }}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite"
          style={[styles.bold, { color: tokens.text }]}>
          {calendarMonthLabel(visibleMonth, locale)}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month"
          accessibilityState={{ disabled: Boolean(disabled) }} disabled={disabled}
          onPress={() => setMonth(addCalendarMonths(visibleMonth, 1))}
          style={[styles.navButton, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
          <Text style={{ color: tokens.text }}>›</Text>
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {calendarWeekdayNames(weekStartsOn, locale).map((name) => (
          <Text key={name} style={[styles.weekday, { color: tokens.muted }]}>{name}</Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0].date} style={styles.weekRow}>
          {week.map((day) => {
            const isSelected = day.date === selected;
            const isDisabled = Boolean(disabled)
              || isCalendarDateDisabled(day.date, { min, max, disabledDates });
            const colors = calendarDayColors(
              { selected: isSelected, today: day.date === today, outsideMonth: !day.inMonth },
              tokens);
            return (
              <Pressable key={day.date} accessibilityRole="button"
                accessibilityLabel={`${calendarDateLabel(day.date, locale)}${day.date === today ? ", today" : ""}${isSelected ? ", selected" : ""}`}
                accessibilityState={advancedInputAccessibilityState(isSelected, isDisabled)}
                disabled={isDisabled} onPress={() => select(day.date)}
                style={[styles.day, {
                  backgroundColor: colors.backgroundColor,
                  borderColor: colors.borderColor,
                  opacity: isDisabled ? 0.45 : 1,
                }]}>
                <Text style={{
                  color: colors.color,
                  fontWeight: isSelected || day.date === today ? "700" : "400",
                  textDecorationLine: isDisabled ? "line-through" : "none",
                }}>{day.day}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      {selected ? (
        <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
          Selected: {calendarDateLabel(selected, locale)}
        </Text>
      ) : null}
    </View>
  );
});

/* --------------------------------- Carousel --------------------------------- */

export interface CarouselProps extends Omit<ViewProps, "style"> {
  label: string;
  items: CarouselItemData[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  loop?: boolean;
  autoPlay?: number;
  renderItem?: (item: CarouselItemData, index: number) => ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Carousel = /*#__PURE__*/ forwardRef<View, CarouselProps>(function Carousel(
  { label, items, index, defaultIndex = 0, onIndexChange, loop = false, autoPlay,
    renderItem, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const current = carouselIndex(index ?? internal, count, loop);
  const interval = sanitizeCarouselAutoPlay(autoPlay);
  const goTo = useCallback((next: number) => {
    const target = carouselIndex(next, count, loop);
    if (index === undefined) setInternal(target);
    onIndexChange?.(target);
  }, [count, loop, index, onIndexChange]);
  useEffect(() => {
    if (!interval || paused || count < 2) return undefined;
    const timer = setInterval(
      () => goTo(carouselNextIndex(current, count, true)), interval);
    return () => clearInterval(timer);
  }, [interval, paused, count, current, goTo]);
  const slide = items[current];
  const control = (text: string, a11yLabel: string, disabled: boolean, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={a11yLabel}
      accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={[styles.control, {
        borderColor: tokens.border, backgroundColor: tokens.surface,
        opacity: disabled ? 0.55 : 1,
      }]}>
      <Text style={[styles.bold, { color: tokens.text }]}>{text}</Text>
    </Pressable>
  );
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.stack, style]}>
      <View accessibilityLabel={slide
        ? carouselSlideLabel(current, count, slide.title) : "No slides"}
        style={[styles.slide, {
          backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
        }]}>
        {slide ? (renderItem ? renderItem(slide, current) : (
          <>
            <Text accessibilityRole="header"
              style={[styles.slideTitle, { color: tokens.text }]}>{slide.title}</Text>
            {slide.description
              ? <Text style={{ color: tokens.muted }}>{slide.description}</Text> : null}
          </>
        )) : <Text style={{ color: tokens.muted }}>No slides</Text>}
        {children}
      </View>
      <View style={styles.controls}>
        {control("‹ Previous", "Previous slide",
          !carouselCanGoPrevious(current, count, loop),
          () => goTo(carouselPreviousIndex(current, count, loop)))}
        {control("Next ›", "Next slide",
          !carouselCanGoNext(current, count, loop),
          () => goTo(carouselNextIndex(current, count, loop)))}
        {interval ? control(paused ? "Play" : "Pause",
          paused ? "Play autoplay" : "Pause autoplay", false,
          () => setPaused(!paused)) : null}
      </View>
      <View style={styles.controls} accessibilityLabel="Choose slide">
        {items.map((item, i) => (
          <Pressable key={item.id} accessibilityRole="button"
            accessibilityLabel={`Go to ${carouselSlideLabel(i, count, item.title)}`}
            accessibilityState={advancedInputAccessibilityState(i === current)}
            onPress={() => goTo(i)}
            style={[styles.dot, {
              borderColor: i === current ? tokens.accent : tokens.border,
              backgroundColor: i === current ? tokens.accent : tokens.surface,
            }]}>
            <Text style={{
              color: i === current ? tokens.onAccent : tokens.muted,
              fontWeight: i === current ? "700" : "400",
            }}>{i + 1}</Text>
          </Pressable>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
        {slide ? carouselSlideLabel(current, count, slide.title) : "No slides"}
      </Text>
    </View>
  );
});

/* --------------------------------- Combobox --------------------------------- */

export interface ComboboxProps extends Omit<ViewProps, "style"> {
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
  style?: StyleProp<ViewStyle>;
}
export const Combobox = /*#__PURE__*/ forwardRef<View, ComboboxProps>(function Combobox(
  { label, options, value, defaultValue, onValueChange, placeholder = "Type to search",
    description, error, required, disabled, emptyText = "No options match",
    style, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(defaultValue ?? "");
  const currentValue = value ?? internal;
  const selected = comboboxSelectedOption(options, currentValue);
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const filtered = useMemo(
    () => filterComboboxOptions(options, query ?? ""), [options, query]);
  const commit = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onValueChange?.(option.value);
    setQuery(null);
    setOpen(false);
  };
  return (
    <View {...props} ref={ref} style={[styles.stack, style]}>
      <Text style={[styles.bold, { color: tokens.text }]}>
        {label}{required ? " *" : ""}
      </Text>
      {description ? <Text style={{ color: tokens.muted }}>{description}</Text> : null}
      <View style={styles.controls}>
        <TextInput accessibilityLabel={label}
          accessibilityHint={[description, error ? `Error: ${error}` : undefined]
            .filter(Boolean).join(". ") || undefined}
          accessibilityState={{ disabled: Boolean(disabled), expanded: open }}
          placeholder={placeholder} placeholderTextColor={tokens.muted}
          editable={!disabled} value={query ?? selected?.label ?? ""}
          onChangeText={(text) => { setQuery(text); setOpen(true); }}
          onFocus={() => { if (!disabled) setOpen(true); }}
          style={[styles.input, {
            color: tokens.text, backgroundColor: tokens.surfaceRaised,
            borderColor: error ? tokens.danger : tokens.border, flex: 1,
          }]} />
        {currentValue && !disabled ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label}`}
            onPress={() => {
              if (value === undefined) setInternal("");
              onValueChange?.("");
              setQuery(null);
            }}
            style={[styles.control, {
              borderColor: tokens.border, backgroundColor: tokens.surface,
            }]}>
            <Text style={[styles.bold, { color: tokens.text }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <ScrollView style={[styles.list, { borderColor: tokens.border }]}>
          {filtered.length === 0
            ? <Text style={[styles.empty, { color: tokens.muted }]}>{emptyText}</Text>
            : filtered.map((option) => (
              <Pressable key={option.value} accessibilityRole="radio"
                accessibilityLabel={option.description
                  ? `${option.label}. ${option.description}` : option.label}
                accessibilityState={advancedInputAccessibilityState(
                  option.value === currentValue, option.disabled)}
                disabled={option.disabled} onPress={() => commit(option)}
                style={[styles.option, {
                  backgroundColor: option.value === currentValue
                    ? tokens.surface : "transparent",
                  opacity: option.disabled ? 0.55 : 1,
                }]}>
                <Text style={{
                  color: tokens.text,
                  fontWeight: option.value === currentValue ? "700" : "400",
                }}>
                  {option.value === currentValue ? "✓ " : ""}{option.label}
                </Text>
                {option.description
                  ? <Text style={{ color: tokens.muted }}>{option.description}</Text> : null}
              </Pressable>
            ))}
        </ScrollView>
      ) : null}
      <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
        {open ? comboboxStatusText(filtered.length) : ""}
      </Text>
      {error ? (
        <Text accessibilityLiveRegion="assertive" style={{ color: tokens.danger }}>{error}</Text>
      ) : null}
    </View>
  );
});

/* ---------------------------------- Command ---------------------------------- */

export interface CommandProps extends Omit<ViewProps, "style"> {
  title: string;
  items: CommandItemData[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItemData) => void;
  triggerLabel?: string;
  placeholder?: string;
  emptyText?: string;
  /** Web Cmd/Ctrl+K parity prop; no global shortcut exists on native. */
  shortcut?: boolean;
  style?: StyleProp<ViewStyle>;
}
export const Command = /*#__PURE__*/ forwardRef<View, CommandProps>(function Command(
  { title, items, open, defaultOpen = false, onOpenChange, onSelect, triggerLabel,
    placeholder = "Type a command or search", emptyText = "No commands match",
    shortcut: _shortcut, style, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => filterCommandItems(items, query), [items, query]);
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
    if (!next) setQuery("");
  };
  const choose = (item: CommandItemData) => {
    if (item.disabled) return;
    onSelect?.(item);
    setOpen(false);
  };
  return (
    <View {...props} ref={ref} style={style}>
      {triggerLabel ? (
        <Pressable accessibilityRole="button" accessibilityLabel={triggerLabel}
          accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(true)}
          style={[styles.control, {
            borderColor: tokens.border, backgroundColor: tokens.surface,
          }]}>
          <Text style={[styles.bold, { color: tokens.text }]}>{triggerLabel}</Text>
        </Pressable>
      ) : null}
      <Modal visible={isOpen} transparent animationType="fade"
        onRequestClose={() => setOpen(false)} accessibilityViewIsModal>
        <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title}`}
          onPress={() => setOpen(false)} style={styles.backdrop}>
          <View style={[styles.dialog, {
            backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
          }]}>
            <Text accessibilityRole="header"
              style={[styles.slideTitle, { color: tokens.text }]}>{title}</Text>
            <TextInput accessibilityLabel={placeholder} placeholder={placeholder}
              placeholderTextColor={tokens.muted} value={query} onChangeText={setQuery}
              autoFocus
              style={[styles.input, {
                color: tokens.text, backgroundColor: tokens.surface,
                borderColor: tokens.border,
              }]} />
            <ScrollView style={styles.commandList}>
              {filtered.length === 0
                ? <Text style={[styles.empty, { color: tokens.muted }]}>{emptyText}</Text>
                : filtered.map((item) => (
                  <Pressable key={item.id} accessibilityRole="button"
                    accessibilityLabel={item.description
                      ? `${item.label}. ${item.description}` : item.label}
                    accessibilityState={{ disabled: Boolean(item.disabled) }}
                    disabled={item.disabled} onPress={() => choose(item)}
                    style={[styles.option, { opacity: item.disabled ? 0.55 : 1 }]}>
                    <Text style={{ color: tokens.text }}>{item.label}</Text>
                    {item.description
                      ? <Text style={{ color: tokens.muted }}>{item.description}</Text> : null}
                    {item.group
                      ? <Text style={{ color: tokens.muted }}>{item.group}</Text> : null}
                  </Pressable>
                ))}
            </ScrollView>
            <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
              {comboboxStatusText(filtered.length)}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close"
              onPress={() => setOpen(false)}
              style={[styles.control, {
                borderColor: tokens.border, backgroundColor: tokens.surface,
              }]}>
              <Text style={[styles.bold, { color: tokens.text }]}>Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
});

/* --------------------------------- Resizable --------------------------------- */

export interface ResizableProps extends Omit<ViewProps, "style"> {
  label: string;
  panels: ResizablePanelData[];
  direction?: ResizableDirection;
  sizes?: number[];
  defaultSizes?: number[];
  onSizesChange?: (sizes: number[]) => void;
  renderPanel?: (panel: ResizablePanelData, index: number) => ReactNode;
  style?: StyleProp<ViewStyle>;
}
export const Resizable = /*#__PURE__*/ forwardRef<View, ResizableProps>(function Resizable(
  { label, panels, direction = "horizontal", sizes, defaultSizes, onSizesChange,
    renderPanel, accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState<number[]>(
    () => resizableSizes(panels, defaultSizes));
  const current = resizableSizes(panels, sizes ?? internal);
  const extent = useRef(0);
  const currentRef = useRef(current);
  currentRef.current = current;
  const apply = useCallback((next: number[]) => {
    if (sizes === undefined) setInternal(next);
    onSizesChange?.(next);
  }, [sizes, onSizesChange]);
  const responders = useMemo(() => panels.slice(0, -1).map((_, handle) => {
    let startSizes: number[] = [];
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => { startSizes = currentRef.current; },
      onPanResponderMove: (_event, gesture) => {
        const deltaPx = direction === "horizontal" ? gesture.dx : gesture.dy;
        const delta = extent.current > 0 ? (deltaPx / extent.current) * 100 : 0;
        apply(resizePanels(panels, startSizes, handle, delta));
      },
    });
  }), [panels, direction, apply]);
  const onLayout = (event: LayoutChangeEvent) => {
    extent.current = direction === "horizontal"
      ? event.nativeEvent.layout.width : event.nativeEvent.layout.height;
  };
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label}
      onLayout={onLayout}
      style={[styles.resizable, {
        flexDirection: direction === "horizontal" ? "row" : "column",
        backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
      }, style]}>
      {panels.map((panel, i) => (
        <Fragment key={panel.id}>
          <View accessibilityLabel={panel.label}
            style={[styles.panel, { flexBasis: `${current[i]}%`, flexGrow: 0, flexShrink: 1 }]}>
            {renderPanel ? renderPanel(panel, i) : (
              <>
                <Text style={[styles.bold, { color: tokens.text }]}>{panel.label}</Text>
                {panel.description
                  ? <Text style={{ color: tokens.muted }}>{panel.description}</Text> : null}
              </>
            )}
          </View>
          {i < panels.length - 1 ? (
            <Pressable {...responders[i].panHandlers}
              accessibilityRole="adjustable"
              accessibilityLabel={resizableHandleLabel(panel)}
              accessibilityValue={{
                min: panel.minSize ?? 5, max: panel.maxSize ?? 95,
                now: Math.round(current[i]),
                text: resizableValueText(panel, current[i]),
              }}
              accessibilityActions={[
                { name: "increment", label: `Increase ${panel.label} size` },
                { name: "decrement", label: `Decrease ${panel.label} size` },
              ]}
              onAccessibilityAction={(event: AccessibilityActionEvent) => {
                const delta = event.nativeEvent.actionName === "increment" ? 2
                  : event.nativeEvent.actionName === "decrement" ? -2 : 0;
                if (delta) apply(resizePanels(panels, current, i, delta));
              }}
              style={[styles.handle, direction === "horizontal"
                ? { width: advancedInputMetrics.handleMinWidth }
                : { height: advancedInputMetrics.handleMinHeight },
              { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Text accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ color: tokens.muted }}>
                {direction === "horizontal" ? "⋮" : "⋯"}
              </Text>
            </Pressable>
          ) : null}
        </Fragment>
      ))}
    </View>
  );
});
export const ResizablePanelGroup = Resizable;

const styles = /*#__PURE__*/ StyleSheet.create({
  bold: { fontWeight: "600" },
  stack: { gap: 8 },
  calendar: {
    borderWidth: 1, borderRadius: advancedInputMetrics.radius, padding: 16, gap: 4,
  },
  rowBetween: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  navButton: {
    minWidth: advancedInputMetrics.controlMinHeight,
    minHeight: advancedInputMetrics.controlMinHeight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderRadius: 10,
  },
  weekRow: { flexDirection: "row", gap: 2 },
  weekday: {
    flex: 1, textAlign: "center", fontSize: 12, fontWeight: "600", paddingVertical: 6,
  },
  day: {
    flex: 1, minWidth: advancedInputMetrics.dayMinWidth, minHeight: advancedInputMetrics.dayMinHeight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderRadius: 10,
  },
  slide: {
    borderWidth: 1, borderRadius: advancedInputMetrics.radius,
    padding: 24, minHeight: 128, gap: 8,
  },
  slideTitle: { fontSize: 18, fontWeight: "600" },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  control: {
    minHeight: advancedInputMetrics.controlMinHeight, paddingHorizontal: 16,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderRadius: 10,
  },
  dot: {
    minWidth: advancedInputMetrics.controlMinHeight,
    minHeight: advancedInputMetrics.controlMinHeight,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderRadius: 999,
  },
  input: {
    minHeight: advancedInputMetrics.controlMinHeight, paddingHorizontal: 12,
    borderWidth: 1, borderRadius: 10,
  },
  list: { maxHeight: 256, borderWidth: 1, borderRadius: 12, padding: 4 },
  option: {
    minHeight: advancedInputMetrics.optionMinHeight, justifyContent: "center",
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, gap: 2,
  },
  empty: { padding: 12 },
  backdrop: {
    flex: 1, justifyContent: "center", padding: 16,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  dialog: {
    borderWidth: 1, borderRadius: 16, padding: 16, gap: 12, maxHeight: "90%",
  },
  commandList: { maxHeight: 320 },
  resizable: {
    borderWidth: 1, borderRadius: advancedInputMetrics.radius,
    overflow: "hidden", minHeight: 160,
  },
  panel: { padding: 16, gap: 6 },
  handle: {
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
});
