import { createContext, forwardRef, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextProps, TextStyle, ViewProps, ViewStyle } from "react-native";
import {
  accordionOpenValues, alertIcon, nextAccordionValue,
} from "@wrapcraft/core";
import type {
  AccordionType, AlertVariant, TabLike, TabsOrientation, ToggleSize, ToggleVariant,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  alertColors, alertLiveRegion, expandedAccessibilityState, tabAccessibilityState,
  toggleAccessibilityState, toggleColors, toggleMetrics,
} from "./logic.js";

/* ---------------------------------- Alert --------------------------------- */

export interface AlertProps extends Omit<ViewProps, "style"> {
  variant?: AlertVariant;
  /** Visible title naming what happened. Required unless AlertTitle is a child. */
  title?: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Live-region message: warning/danger assertive, info/success polite. */
export const Alert = /*#__PURE__*/ forwardRef<View, AlertProps>(function Alert(
  { variant = "info", title, description, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const colors = alertColors(variant, tokens);
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion={alertLiveRegion(variant)}
      accessibilityLabel={accessibilityLabel ?? ([title, description].filter(Boolean).join(". ") || undefined)}
      style={[
        styles.alert,
        {
          backgroundColor: tokens.surfaceRaised,
          borderColor: tokens.border,
          borderLeftColor: colors.borderColor,
        },
        style,
      ]}
    >
      <View style={[styles.alertIcon, { backgroundColor: colors.iconBackgroundColor }]}>
        <Text style={{ color: colors.iconColor, fontSize: 13, fontWeight: "700" }}>{alertIcon(variant)}</Text>
      </View>
      <View style={styles.alertBody}>
        {title ? <Text style={[styles.alertTitle, { color: tokens.text }]}>{title}</Text> : null}
        {description ? <Text style={[styles.alertDescription, { color: tokens.muted }]}>{description}</Text> : null}
        {children}
      </View>
    </View>
  );
});

export interface AlertTitleProps extends TextProps { children?: ReactNode }
export const AlertTitle = /*#__PURE__*/ forwardRef<Text, AlertTitleProps>(function AlertTitle(
  { style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <Text {...props} ref={ref} style={[styles.alertTitle, { color: tokens.text }, style as StyleProp<TextStyle>]}>
      {children}
    </Text>
  );
});

export interface AlertDescriptionProps extends TextProps { children?: ReactNode }
export const AlertDescription = /*#__PURE__*/ forwardRef<Text, AlertDescriptionProps>(function AlertDescription(
  { style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <Text {...props} ref={ref} style={[styles.alertDescription, { color: tokens.muted }, style as StyleProp<TextStyle>]}>
      {children}
    </Text>
  );
});

/* -------------------------------- Accordion ------------------------------- */

interface AccordionContextValue {
  openValues: string[];
  disabled?: boolean;
  toggle: (value: string) => void;
}
const AccordionContext = /*#__PURE__*/ createContext<AccordionContextValue | null>(null);

export interface AccordionProps extends Omit<ViewProps, "style"> {
  type?: AccordionType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[] | undefined) => void;
  collapsible?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function Accordion({
  type = "single", value, defaultValue, onValueChange, collapsible = true,
  disabled, style, children, ...props
}: AccordionProps) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState<string | string[] | undefined>(defaultValue);
  const current = value ?? internal;
  const toggle = (item: string) => {
    const next = nextAccordionValue(type, current, item, collapsible);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <AccordionContext.Provider value={{ openValues: accordionOpenValues(current), disabled, toggle }}>
      <View
        {...props}
        style={[styles.accordion, { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}
      >
        {children}
      </View>
    </AccordionContext.Provider>
  );
}

interface AccordionItemContextValue { value: string; open: boolean; disabled?: boolean }
const AccordionItemContext = /*#__PURE__*/ createContext<AccordionItemContextValue | null>(null);

export interface AccordionItemProps extends Omit<ViewProps, "style"> {
  value: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function AccordionItem({ value, disabled, style, children, ...props }: AccordionItemProps) {
  const { tokens } = useWrapcraftTheme();
  const accordion = useContext(AccordionContext);
  const itemDisabled = disabled ?? accordion?.disabled;
  const open = accordion?.openValues.includes(value) ?? false;
  return (
    <AccordionItemContext.Provider value={{ value, open, disabled: itemDisabled }}>
      <View {...props} style={[styles.accordionItem, { borderTopColor: tokens.border }, style]}>
        {children}
      </View>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Pressable trigger: accessibilityState expanded carries the state. */
export const AccordionTrigger = /*#__PURE__*/ forwardRef<View, AccordionTriggerProps>(function AccordionTrigger(
  { disabled, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const accordion = useContext(AccordionContext);
  const item = useContext(AccordionItemContext);
  const triggerDisabled = disabled ?? item?.disabled;
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => { if (item && !triggerDisabled) accordion?.toggle(item.value); }}
      disabled={triggerDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expandedAccessibilityState(item?.open, triggerDisabled)}
      aria-expanded={item?.open ?? false}
      style={[styles.trigger, { opacity: triggerDisabled ? 0.55 : 1 }, style]}
    >
      <Text style={[styles.triggerText, { color: tokens.text }]}>{children}</Text>
      <Text
        style={{
          color: tokens.muted,
          transform: [{ rotate: item?.open ? "180deg" : "0deg" }],
        }}
      >
        ▾
      </Text>
    </Pressable>
  );
});

export interface AccordionContentProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function AccordionContent({ style, children, ...props }: AccordionContentProps) {
  const item = useContext(AccordionItemContext);
  if (!item?.open) return null;
  return (
    <View {...props} style={[styles.content, style]}>
      {typeof children === "string" ? <ContentText>{children}</ContentText> : children}
    </View>
  );
}

function ContentText({ children }: { children: ReactNode }) {
  const { tokens } = useWrapcraftTheme();
  return <Text style={{ color: tokens.text, fontSize: 15, lineHeight: 22 }}>{children}</Text>;
}

/* ------------------------------- Collapsible ------------------------------ */

interface CollapsibleContextValue { open: boolean; disabled?: boolean; toggle: () => void }
const CollapsibleContext = /*#__PURE__*/ createContext<CollapsibleContextValue | null>(null);

export interface CollapsibleProps extends Omit<ViewProps, "style"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function Collapsible({
  open, defaultOpen, onOpenChange, disabled, style, children, ...props
}: CollapsibleProps) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const toggle = () => {
    if (disabled) return;
    const next = !isOpen;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <CollapsibleContext.Provider value={{ open: isOpen, disabled, toggle }}>
      <View
        {...props}
        style={[styles.collapsible, { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}
      >
        {children}
      </View>
    </CollapsibleContext.Provider>
  );
}

export interface CollapsibleTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const CollapsibleTrigger = /*#__PURE__*/ forwardRef<View, CollapsibleTriggerProps>(function CollapsibleTrigger(
  { disabled, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const collapsible = useContext(CollapsibleContext);
  const triggerDisabled = disabled ?? collapsible?.disabled;
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => { if (!triggerDisabled) collapsible?.toggle(); }}
      disabled={triggerDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expandedAccessibilityState(collapsible?.open, triggerDisabled)}
      aria-expanded={collapsible?.open ?? false}
      style={[styles.trigger, { opacity: triggerDisabled ? 0.55 : 1 }, style]}
    >
      <Text style={[styles.triggerText, { color: tokens.text }]}>{children}</Text>
      <Text
        style={{
          color: tokens.muted,
          transform: [{ rotate: collapsible?.open ? "180deg" : "0deg" }],
        }}
      >
        ▾
      </Text>
    </Pressable>
  );
});

export interface CollapsibleContentProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function CollapsibleContent({ style, children, ...props }: CollapsibleContentProps) {
  const collapsible = useContext(CollapsibleContext);
  if (!collapsible?.open) return null;
  return (
    <View {...props} style={[styles.content, style]}>
      {typeof children === "string" ? <ContentText>{children}</ContentText> : children}
    </View>
  );
}

/* ---------------------------------- Tabs ---------------------------------- */

interface TabsContextValue {
  selected?: string;
  orientation: TabsOrientation;
  select: (value: string) => void;
  register: (tab: TabLike) => TabLike[];
  tabs: () => TabLike[];
}
const TabsContext = /*#__PURE__*/ createContext<TabsContextValue | null>(null);

function effectiveSelected(tabs: TabsContextValue | null, registered: TabLike[]): string | undefined {
  if (tabs?.selected !== undefined) return tabs.selected;
  return registered.find((t) => !t.disabled)?.value;
}

export interface TabsProps extends Omit<ViewProps, "style"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function Tabs({
  value, defaultValue, onValueChange, orientation = "horizontal", style, children, ...props
}: TabsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const registry = useRef<TabLike[]>([]);
  const selected = value ?? internal;
  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  const context: TabsContextValue = {
    selected, orientation, select,
    register: (tab) => {
      const existing = registry.current.find((t) => t.value === tab.value);
      if (existing) existing.disabled = tab.disabled;
      else registry.current.push({ ...tab });
      return registry.current;
    },
    tabs: () => registry.current,
  };
  return (
    <TabsContext.Provider value={context}>
      <View {...props} style={[orientation === "vertical" ? styles.tabsVertical : undefined, style]}>
        {children}
      </View>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends Omit<ViewProps, "style"> {
  /** Accessible label naming the tab set. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TabsList({ label, accessibilityLabel, style, children, ...props }: TabsListProps) {
  const { tokens } = useWrapcraftTheme();
  const tabs = useContext(TabsContext);
  const vertical = tabs?.orientation === "vertical";
  const list = (
    <View
      {...props}
      accessible={false}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        vertical ? styles.tabsListVertical : styles.tabsList,
        vertical ? { borderRightColor: tokens.border } : { borderBottomColor: tokens.border },
        style,
      ]}
    >
      {children}
    </View>
  );
  // Horizontal tab lists scroll rather than squeeze labels on narrow screens.
  return vertical ? list : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>{list}</ScrollView>
  );
}

export interface TabsTriggerProps extends Omit<ViewProps, "style"> {
  value: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const TabsTrigger = /*#__PURE__*/ forwardRef<View, TabsTriggerProps>(function TabsTrigger(
  { value, disabled, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const tabs = useContext(TabsContext);
  const registered = tabs ? tabs.register({ value, disabled: Boolean(disabled) }) : [{ value, disabled: Boolean(disabled) }];
  const selected = effectiveSelected(tabs, registered) === value;
  const vertical = tabs?.orientation === "vertical";
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => { if (!disabled) tabs?.select(value); }}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={tabAccessibilityState(selected, disabled)}
      aria-selected={selected}
      style={[
        styles.tab,
        vertical ? styles.tabVertical : styles.tabHorizontal,
        {
          borderBottomColor: !vertical && selected ? tokens.accent : "transparent",
          borderRightColor: vertical && selected ? tokens.accent : "transparent",
          opacity: disabled ? 0.55 : 1,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: selected ? tokens.text : tokens.muted,
          fontSize: 15,
          fontWeight: selected ? "700" : "400",
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
});

export interface TabsContentProps extends Omit<ViewProps, "style"> {
  value: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TabsContent({ value, style, children, ...props }: TabsContentProps) {
  const tabs = useContext(TabsContext);
  const selected = effectiveSelected(tabs, tabs?.tabs() ?? []) === value;
  if (!selected) return null;
  return (
    <View {...props} style={[styles.tabsContent, style]}>
      {typeof children === "string" ? <ContentText>{children}</ContentText> : children}
    </View>
  );
}

/* --------------------------------- Toggle --------------------------------- */

export interface ToggleProps extends Omit<ViewProps, "style"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Pressed/unpressed command: accessibilityState selected carries the state. */
export const Toggle = /*#__PURE__*/ forwardRef<View, ToggleProps>(function Toggle(
  { pressed, defaultPressed, onPressedChange, variant = "default", size = "md", disabled, accessibilityLabel, style, children, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(Boolean(defaultPressed));
  const isPressed = pressed ?? internal;
  const colors = toggleColors(variant, isPressed, tokens);
  const metrics = toggleMetrics[size];
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => {
        if (disabled) return;
        const next = !isPressed;
        if (pressed === undefined) setInternal(next);
        onPressedChange?.(next);
      }}
      disabled={disabled}
      hitSlop={metrics.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={toggleAccessibilityState(isPressed, disabled)}
      aria-pressed={isPressed}
      style={[
        styles.toggle,
        {
          minHeight: metrics.minHeight,
          paddingVertical: metrics.paddingVertical,
          paddingHorizontal: metrics.paddingHorizontal,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          opacity: disabled ? 0.55 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: colors.color, fontSize: metrics.fontSize, fontWeight: "600" }}>{children}</Text>
    </Pressable>
  );
});

const styles = /*#__PURE__*/ StyleSheet.create({
  alert: {
    flexDirection: "row", gap: 12, alignItems: "flex-start", padding: 16,
    borderWidth: 1, borderLeftWidth: 4, borderRadius: 10,
  },
  alertIcon: {
    width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center",
  },
  alertBody: { flex: 1, gap: 4 },
  alertTitle: { fontWeight: "700", fontSize: 15, lineHeight: 20 },
  alertDescription: { fontSize: 15, lineHeight: 22 },
  accordion: { borderWidth: 1, borderRadius: 10, overflow: "hidden" },
  accordionItem: { borderTopWidth: 1 },
  collapsible: { borderWidth: 1, borderRadius: 10 },
  trigger: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: 16, minHeight: 44, paddingVertical: 12, paddingHorizontal: 16,
  },
  triggerText: { flex: 1, fontWeight: "600", fontSize: 15, lineHeight: 20 },
  content: { paddingHorizontal: 16, paddingBottom: 16 },
  tabsVertical: { flexDirection: "row", gap: 16 },
  tabsList: { flexDirection: "row", gap: 4, borderBottomWidth: 1 },
  tabsListVertical: { flexDirection: "column", gap: 4, borderRightWidth: 1 },
  tab: { minHeight: 44, justifyContent: "center", paddingVertical: 10, paddingHorizontal: 16 },
  tabHorizontal: { borderBottomWidth: 3 },
  tabVertical: { borderRightWidth: 3, alignItems: "flex-start" },
  tabsContent: { paddingVertical: 16 },
  toggle: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderWidth: 1, borderRadius: 10, alignSelf: "flex-start",
  },
});
