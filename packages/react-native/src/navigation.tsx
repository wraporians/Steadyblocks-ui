import { createContext, forwardRef, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import { toggleGroupNextValue } from "@wrapcraft/core";
import type {
  AlertDialogSize, AlertDialogVariant, ContextMenuItemVariant, MenubarItemVariant,
  MenubarSize, NavigationMenuOrientation, ToggleGroupOrientation, ToggleGroupSize,
  ToggleGroupType, ToggleGroupVariant,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  alertDialogActionColors, menubarMetrics, navigationMenuItemColor, navigationMetrics,
  navigationTriggerAccessibilityState, toggleGroupAccessibilityState, toggleGroupItemColors,
  toggleGroupMetrics,
} from "./logic.js";

/**
 * Navigation primitives on React Native. AlertDialog is a native Modal that
 * must be answered (Android back cancels, backdrop does not dismiss).
 * ContextMenu opens on long-press
 * into a Modal menu, Menubar triggers open Modal menus, NavigationMenu is a
 * labelled list of link-role Pressables with disclosure panels, ToggleGroup
 * items carry pressed state as accessibilityState selected. No DOM/CSS:
 * tokens are JS values, targets are >=44dp.
 */

function textNode(children: ReactNode, style: StyleProp<TextStyle>): ReactNode {
  return typeof children === "string" || typeof children === "number"
    ? <Text style={style}>{children}</Text> : children;
}
function labelOf(accessibilityLabel: string | undefined, children: ReactNode): string | undefined {
  return accessibilityLabel ?? (typeof children === "string" ? children : undefined);
}
function useOpenState(opts: {
  open?: boolean; defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void; disabled?: boolean;
}) {
  const [internal, setInternal] = useState(Boolean(opts.defaultOpen));
  const isOpen = opts.open ?? internal;
  const setOpen = (next: boolean) => {
    if (opts.disabled && next) return;
    if (opts.open === undefined) setInternal(next);
    opts.onOpenChange?.(next);
  };
  return { isOpen, setOpen };
}

/* ------------------------------ AlertDialog ------------------------------- */

interface AlertDialogContextValue {
  open: boolean;
  disabled?: boolean;
  setOpen: (open: boolean) => void;
}
const AlertDialogContext = /*#__PURE__*/ createContext<AlertDialogContextValue | null>(null);

export interface AlertDialogProps extends Omit<ViewProps, "style"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Modal decision dialog (native Modal): title + description + explicit confirm. */
export function AlertDialog({
  open, defaultOpen, onOpenChange, disabled, style, children, ...props
}: AlertDialogProps) {
  const state = useOpenState({ open, defaultOpen, onOpenChange, disabled });
  return (
    <AlertDialogContext.Provider value={{ open: state.isOpen, disabled, setOpen: state.setOpen }}>
      <View {...props} style={style}>{children}</View>
    </AlertDialogContext.Provider>
  );
}

export interface AlertDialogTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const AlertDialogTrigger = /*#__PURE__*/ forwardRef<View, AlertDialogTriggerProps>(
  function AlertDialogTrigger({ disabled, accessibilityLabel, style, children, ...props }, ref) {
    const ctx = useContext(AlertDialogContext);
    const { tokens } = useWrapcraftTheme();
    const triggerDisabled = disabled ?? ctx?.disabled;
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!triggerDisabled) ctx?.setOpen(true); }}
        disabled={triggerDisabled}
        accessibilityRole="button" accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={navigationTriggerAccessibilityState(ctx?.open, triggerDisabled)}
        aria-expanded={ctx?.open ?? false} aria-haspopup="dialog"
        style={[styles.trigger,
          { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
            opacity: triggerDisabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.triggerText, { color: tokens.text }])}
      </Pressable>
    );
  },
);

export interface AlertDialogContentProps extends Omit<ViewProps, "style"> {
  /** Required: names the decision (header text + modal label). */
  title: string;
  /** Required: states the consequence of confirming. */
  description: string;
  /** Required: names the action, e.g. "Delete project" — never "OK". */
  confirmLabel: string;
  cancelLabel?: string;
  variant?: AlertDialogVariant;
  /** Web parity; native panel width follows the screen. */
  size?: AlertDialogSize;
  onConfirm?: () => void;
  onCancel?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function AlertDialogContent({
  title, description, confirmLabel, cancelLabel = "Cancel", variant = "default",
  size: _size, onConfirm, onCancel, accessibilityLabel, style, children, ...props
}: AlertDialogContentProps) {
  const ctx = useContext(AlertDialogContext);
  const { tokens } = useWrapcraftTheme();
  if (!ctx?.open) return null;
  const cancel = () => { onCancel?.(); ctx.setOpen(false); };
  const confirm = () => { onConfirm?.(); ctx.setOpen(false); };
  const actionColors = alertDialogActionColors(variant, tokens);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={cancel}
      accessibilityViewIsModal>
      <View style={styles.backdrop}>
        <View {...props} accessibilityLabel={accessibilityLabel ?? title}
          style={[styles.panel,
            { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
              borderTopColor: variant === "destructive" ? tokens.danger : tokens.border,
              borderTopWidth: variant === "destructive" ? 4 : 1 }, style]}>
          <Text accessibilityRole="header"
            style={[styles.panelTitle, { color: tokens.text }]}>{title}</Text>
          <Text style={[styles.panelDescription, { color: tokens.muted }]}>{description}</Text>
          {children}
          <View style={styles.footer}>
            <Pressable onPress={cancel} accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              style={[styles.footerButton,
                { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }]}>
              <Text style={[styles.footerButtonText, { color: tokens.text }]}>{cancelLabel}</Text>
            </Pressable>
            <Pressable onPress={confirm} accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              style={[styles.footerButton,
                { backgroundColor: actionColors.backgroundColor,
                  borderColor: actionColors.borderColor }]}>
              <Text style={[styles.footerButtonText,
                { color: actionColors.color,
                  fontWeight: variant === "destructive" ? "700" : "600" }]}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ------------------------------ ContextMenu ------------------------------- */

interface ContextMenuContextValue {
  open: boolean;
  disabled?: boolean;
  label: string;
  setOpen: (open: boolean) => void;
}
const ContextMenuContext = /*#__PURE__*/ createContext<ContextMenuContextValue | null>(null);

export interface ContextMenuProps extends Omit<ViewProps, "style"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the actions apply to; names the trigger region and the menu. */
  label: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Long-press menu: trigger region opens a Modal menu panel. */
export function ContextMenu({
  open, defaultOpen, onOpenChange, label, disabled, style, children, ...props
}: ContextMenuProps) {
  const state = useOpenState({ open, defaultOpen, onOpenChange, disabled });
  return (
    <ContextMenuContext.Provider
      value={{ open: state.isOpen, disabled, label, setOpen: state.setOpen }}>
      <View {...props} style={style}>{children}</View>
    </ContextMenuContext.Provider>
  );
}

export interface ContextMenuTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const ContextMenuTrigger = /*#__PURE__*/ forwardRef<View, ContextMenuTriggerProps>(
  function ContextMenuTrigger({ disabled, accessibilityLabel, style, children, ...props }, ref) {
    const ctx = useContext(ContextMenuContext);
    const { tokens } = useWrapcraftTheme();
    const triggerDisabled = disabled ?? ctx?.disabled;
    return (
      <Pressable {...props} ref={ref as never}
        onLongPress={() => { if (!triggerDisabled) ctx?.setOpen(true); }}
        disabled={triggerDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? ctx?.label}
        accessibilityHint="Long press for actions"
        accessibilityState={navigationTriggerAccessibilityState(ctx?.open, triggerDisabled)}
        aria-expanded={ctx?.open ?? false} aria-haspopup="menu"
        style={[styles.contextTrigger,
          { backgroundColor: tokens.surface, borderColor: tokens.border,
            opacity: triggerDisabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.triggerText, { color: tokens.text }])}
      </Pressable>
    );
  },
);

export interface ContextMenuContentProps extends Omit<ViewProps, "style"> {
  title?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function ContextMenuContent({
  title, accessibilityLabel, style, children, ...props
}: ContextMenuContentProps) {
  const ctx = useContext(ContextMenuContext);
  const { tokens } = useWrapcraftTheme();
  if (!ctx?.open) return null;
  const close = () => ctx.setOpen(false);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close}
          accessibilityRole="button" accessibilityLabel="Close menu" />
        <View {...props} accessibilityLabel={accessibilityLabel ?? title ?? ctx.label}
          accessibilityRole="menu"
          style={[styles.panel,
            { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}>
          <Text accessibilityRole="header"
            style={[styles.panelTitle, { color: tokens.text }]}>{title ?? ctx.label}</Text>
          <ScrollView>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export interface ContextMenuItemProps extends Omit<ViewProps, "style"> {
  variant?: ContextMenuItemVariant;
  disabled?: boolean;
  onSelect?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const ContextMenuItem = /*#__PURE__*/ forwardRef<View, ContextMenuItemProps>(
  function ContextMenuItem(
    { variant = "default", disabled, onSelect, onPress, accessibilityLabel, style, children, ...props },
    ref,
  ) {
    const ctx = useContext(ContextMenuContext);
    const { tokens } = useWrapcraftTheme();
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => {
          if (disabled) return;
          onSelect?.(); onPress?.(); ctx?.setOpen(false);
        }}
        disabled={disabled}
        accessibilityRole="menuitem"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={{ disabled: Boolean(disabled) }}
        style={[styles.menuItem, { opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.menuItemText,
          { color: navigationMenuItemColor(variant, tokens),
            fontWeight: variant === "destructive" ? "600" : "400" }])}
      </Pressable>
    );
  },
);

export interface ContextMenuLabelProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function ContextMenuLabel({ style, children, ...props }: ContextMenuLabelProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} style={[styles.menuLabel, style]}>
      {textNode(children, [styles.menuLabelText, { color: tokens.muted }])}
    </View>
  );
}
export interface ContextMenuSeparatorProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
}
export function ContextMenuSeparator({ style, ...props }: ContextMenuSeparatorProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.separator, { backgroundColor: tokens.border }, style]} />
  );
}
export interface ContextMenuShortcutProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function ContextMenuShortcut({ style, children, ...props }: ContextMenuShortcutProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.shortcut, style]}>
      {textNode(children, [styles.shortcutText, { color: tokens.muted }])}
    </View>
  );
}

/* -------------------------------- Menubar --------------------------------- */

interface MenubarContextValue {
  openValue: string | null;
  size: MenubarSize;
  setOpenValue: (value: string | null) => void;
}
const MenubarContext = /*#__PURE__*/ createContext<MenubarContextValue | null>(null);
const MenubarMenuContext = /*#__PURE__*/ createContext<{ value: string } | null>(null);

export interface MenubarProps extends Omit<ViewProps, "style"> {
  label?: string;
  size?: MenubarSize;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** App-style command bar: triggers in a row, each menu opens in a Modal. */
export function Menubar({
  label = "Menu bar", size = "md", accessibilityLabel, style, children, ...props
}: MenubarProps) {
  const { tokens } = useWrapcraftTheme();
  const [openValue, setOpenValue] = useState<string | null>(null);
  return (
    <MenubarContext.Provider value={{ openValue, size, setOpenValue }}>
      <View {...props} accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="menubar"
        style={[styles.menubar,
          { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.menubarRow}>{children}</View>
        </ScrollView>
      </View>
    </MenubarContext.Provider>
  );
}

export interface MenubarMenuProps extends Omit<ViewProps, "style"> {
  value: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function MenubarMenu({ value, style, children, ...props }: MenubarMenuProps) {
  return (
    <MenubarMenuContext.Provider value={{ value }}>
      <View {...props} style={style}>{children}</View>
    </MenubarMenuContext.Provider>
  );
}

export interface MenubarTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const MenubarTrigger = /*#__PURE__*/ forwardRef<View, MenubarTriggerProps>(
  function MenubarTrigger({ disabled, accessibilityLabel, style, children, ...props }, ref) {
    const bar = useContext(MenubarContext);
    const menu = useContext(MenubarMenuContext);
    const { tokens } = useWrapcraftTheme();
    const value = menu?.value ?? "";
    const open = bar?.openValue === value;
    const metrics = menubarMetrics[bar?.size ?? "md"];
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!disabled) bar?.setOpenValue(open ? null : value); }}
        disabled={disabled} hitSlop={metrics.hitSlop}
        accessibilityRole="menuitem"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={navigationTriggerAccessibilityState(open, disabled)}
        aria-expanded={open} aria-haspopup="menu"
        style={[styles.menubarTrigger,
          { minHeight: metrics.minHeight, paddingHorizontal: metrics.paddingHorizontal,
            backgroundColor: open ? tokens.surface : "transparent",
            borderColor: open ? tokens.border : "transparent",
            opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.triggerText,
          { color: tokens.text, fontSize: metrics.fontSize }])}
      </Pressable>
    );
  },
);

export interface MenubarContentProps extends Omit<ViewProps, "style"> {
  title?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function MenubarContent({
  title, accessibilityLabel, style, children, ...props
}: MenubarContentProps) {
  const bar = useContext(MenubarContext);
  const menu = useContext(MenubarMenuContext);
  const { tokens } = useWrapcraftTheme();
  const value = menu?.value ?? "";
  if (bar?.openValue !== value) return null;
  const close = () => bar.setOpenValue(null);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close}
          accessibilityRole="button" accessibilityLabel="Close menu" />
        <View {...props} accessibilityLabel={accessibilityLabel ?? title}
          accessibilityRole="menu"
          style={[styles.panel,
            { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}>
          {title ? (
            <Text accessibilityRole="header"
              style={[styles.panelTitle, { color: tokens.text }]}>{title}</Text>
          ) : null}
          <ScrollView>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export interface MenubarItemProps extends Omit<ViewProps, "style"> {
  variant?: MenubarItemVariant;
  disabled?: boolean;
  onSelect?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const MenubarItem = /*#__PURE__*/ forwardRef<View, MenubarItemProps>(
  function MenubarItem(
    { variant = "default", disabled, onSelect, onPress, accessibilityLabel, style, children, ...props },
    ref,
  ) {
    const bar = useContext(MenubarContext);
    const { tokens } = useWrapcraftTheme();
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => {
          if (disabled) return;
          onSelect?.(); onPress?.(); bar?.setOpenValue(null);
        }}
        disabled={disabled}
        accessibilityRole="menuitem"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={{ disabled: Boolean(disabled) }}
        style={[styles.menuItem, { opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.menuItemText,
          { color: navigationMenuItemColor(variant, tokens),
            fontWeight: variant === "destructive" ? "600" : "400" }])}
      </Pressable>
    );
  },
);

export interface MenubarLabelProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function MenubarLabel({ style, children, ...props }: MenubarLabelProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} style={[styles.menuLabel, style]}>
      {textNode(children, [styles.menuLabelText, { color: tokens.muted }])}
    </View>
  );
}
export interface MenubarSeparatorProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
}
export function MenubarSeparator({ style, ...props }: MenubarSeparatorProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.separator, { backgroundColor: tokens.border }, style]} />
  );
}
export interface MenubarShortcutProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function MenubarShortcut({ style, children, ...props }: MenubarShortcutProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.shortcut, style]}>
      {textNode(children, [styles.shortcutText, { color: tokens.muted }])}
    </View>
  );
}

/* ---------------------------- NavigationMenu ------------------------------ */

interface NavigationMenuContextValue {
  openValue: string | null;
  orientation: NavigationMenuOrientation;
  setOpenValue: (value: string | null) => void;
}
const NavigationMenuContext = /*#__PURE__*/ createContext<NavigationMenuContextValue | null>(null);
const NavigationMenuItemContext = /*#__PURE__*/ createContext<{ value: string } | null>(null);

export interface NavigationMenuProps extends Omit<ViewProps, "style"> {
  label?: string;
  orientation?: NavigationMenuOrientation;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Labelled navigation list: link-role Pressables plus disclosure panels. */
export function NavigationMenu({
  label = "Main", orientation = "horizontal", value, defaultValue, onValueChange,
  accessibilityLabel, style, children, ...props
}: NavigationMenuProps) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const openValue = value !== undefined ? value : internal;
  const setOpenValue = (next: string | null) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <NavigationMenuContext.Provider value={{ openValue, orientation, setOpenValue }}>
      <View {...props} accessibilityLabel={accessibilityLabel ?? label}
        style={style}>{children}</View>
    </NavigationMenuContext.Provider>
  );
}

export interface NavigationMenuListProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const NavigationMenuList = /*#__PURE__*/ forwardRef<View, NavigationMenuListProps>(
  function NavigationMenuList({ style, children, ...props }, ref) {
    const nav = useContext(NavigationMenuContext);
    return (
      <View {...props} ref={ref}
        style={[nav?.orientation === "vertical" ? styles.navListVertical : styles.navList, style]}>
        {children}
      </View>
    );
  },
);

export interface NavigationMenuItemProps extends Omit<ViewProps, "style"> {
  value?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function NavigationMenuItem({
  value = "", style, children, ...props
}: NavigationMenuItemProps) {
  return (
    <NavigationMenuItemContext.Provider value={{ value }}>
      <View {...props} style={style}>{children}</View>
    </NavigationMenuItemContext.Provider>
  );
}

export interface NavigationMenuTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const NavigationMenuTrigger = /*#__PURE__*/ forwardRef<View, NavigationMenuTriggerProps>(
  function NavigationMenuTrigger({ disabled, accessibilityLabel, style, children, ...props }, ref) {
    const nav = useContext(NavigationMenuContext);
    const item = useContext(NavigationMenuItemContext);
    const { tokens } = useWrapcraftTheme();
    const value = item?.value ?? "";
    const open = nav?.openValue === value && value !== "";
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!disabled) nav?.setOpenValue(open ? null : value); }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={navigationTriggerAccessibilityState(open, disabled)}
        aria-expanded={open}
        style={[styles.navTrigger,
          { backgroundColor: open ? tokens.surfaceRaised : "transparent",
            borderColor: open ? tokens.border : "transparent",
            opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.triggerText, { color: tokens.text }])}
        <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ color: tokens.muted }}>▾</Text>
      </Pressable>
    );
  },
);

export interface NavigationMenuContentProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function NavigationMenuContent({ style, children, ...props }: NavigationMenuContentProps) {
  const nav = useContext(NavigationMenuContext);
  const item = useContext(NavigationMenuItemContext);
  const { tokens } = useWrapcraftTheme();
  const value = item?.value ?? "";
  if (nav?.openValue !== value || value === "") return null;
  return (
    <View {...props}
      style={[styles.navContent,
        { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}>
      {children}
    </View>
  );
}

export interface NavigationMenuLinkProps extends Omit<ViewProps, "style"> {
  /** Web parity: navigation itself is the app's onPress. */
  href?: string;
  active?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const NavigationMenuLink = /*#__PURE__*/ forwardRef<View, NavigationMenuLinkProps>(
  function NavigationMenuLink(
    { href: _href, active, disabled, onPress, accessibilityLabel, style, children, ...props },
    ref,
  ) {
    const { tokens } = useWrapcraftTheme();
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!disabled) onPress?.(); }}
        disabled={disabled}
        accessibilityRole="link"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={{ selected: Boolean(active), disabled: Boolean(disabled) }}
        aria-current={active ? "page" : undefined}
        style={[styles.navLink,
          { backgroundColor: active ? tokens.surface : "transparent",
            borderLeftColor: active ? tokens.accent : "transparent",
            opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.navLinkText,
          { color: tokens.text, fontWeight: active ? "700" : "500" }])}
      </Pressable>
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
  toggle: (value: string) => void;
}
const ToggleGroupContext = /*#__PURE__*/ createContext<ToggleGroupContextValue | null>(null);

interface ToggleGroupBaseProps extends Omit<ViewProps, "style"> {
  /** Accessible label naming the set, e.g. "Text alignment". Required. */
  label: string;
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  orientation?: ToggleGroupOrientation;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export type ToggleGroupProps = ToggleGroupBaseProps & (
  | { type?: "single"; value?: string; defaultValue?: string;
      onValueChange?: (value: string) => void }
  | { type: "multiple"; value?: string[]; defaultValue?: string[];
      onValueChange?: (value: string[]) => void }
);
/** Labelled group of pressed/unpressed buttons: selected state, >=44dp. */
export function ToggleGroup(props: ToggleGroupProps) {
  const {
    label, variant = "default", size = "md", orientation = "horizontal", disabled,
    accessibilityLabel, style, children, ...rest
  } = props;
  const { tokens } = useWrapcraftTheme();
  const type: ToggleGroupType = props.type ?? "single";
  const toArray = (v: string | string[] | undefined): string[] =>
    v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [];
  const [internal, setInternal] = useState<string[]>(() => toArray(props.defaultValue));
  const pressed = props.value !== undefined ? toArray(props.value) : internal;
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
  const { type: _type, value: _value, defaultValue: _default, onValueChange: _onChange, ...viewProps } = rest;
  return (
    <ToggleGroupContext.Provider
      value={{ type, pressed, variant, size, orientation, disabled, toggle }}>
      <View {...viewProps} accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="toolbar"
        style={[orientation === "vertical" ? styles.toggleGroupVertical : styles.toggleGroup,
          { backgroundColor: variant === "outline" ? "transparent" : tokens.surface,
            borderColor: tokens.border }, style]}>
        {children}
      </View>
    </ToggleGroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<ViewProps, "style"> {
  value: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const ToggleGroupItem = /*#__PURE__*/ forwardRef<View, ToggleGroupItemProps>(
  function ToggleGroupItem(
    { value, disabled, accessibilityLabel, style, children, ...props }, ref,
  ) {
    const group = useContext(ToggleGroupContext);
    const { tokens } = useWrapcraftTheme();
    const itemDisabled = disabled ?? group?.disabled;
    const pressed = group?.pressed.includes(value) ?? false;
    const metrics = toggleGroupMetrics[group?.size ?? "md"];
    const colors = toggleGroupItemColors(group?.variant ?? "default", pressed, tokens);
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!itemDisabled) group?.toggle(value); }}
        disabled={itemDisabled} hitSlop={metrics.hitSlop}
        accessibilityRole="button"
        accessibilityLabel={labelOf(accessibilityLabel, children)}
        accessibilityState={toggleGroupAccessibilityState(pressed, itemDisabled)}
        aria-pressed={pressed}
        style={[styles.toggleGroupItem,
          { minHeight: metrics.minHeight, paddingHorizontal: metrics.paddingHorizontal,
            backgroundColor: colors.backgroundColor, borderColor: colors.borderColor,
            opacity: itemDisabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.toggleGroupItemText,
          { color: colors.color, fontSize: metrics.fontSize,
            fontWeight: pressed ? "700" : "600" }])}
      </Pressable>
    );
  },
);

const styles = /*#__PURE__*/ StyleSheet.create({
  trigger: {
    flexDirection: "row", alignItems: "center", gap: 8,
    minHeight: navigationMetrics.triggerMinHeight,
    paddingVertical: 10, paddingHorizontal: 16,
    borderWidth: 1, borderRadius: 10, alignSelf: "flex-start",
  },
  triggerText: { fontWeight: "600", fontSize: 16 },
  contextTrigger: {
    minHeight: navigationMetrics.triggerMinHeight, padding: 16,
    borderWidth: 1, borderStyle: "dashed", borderRadius: 12,
  },
  backdrop: {
    flex: 1, justifyContent: "center", alignItems: "center", padding: 16,
    backgroundColor: "rgba(0,0,0,0.48)",
  },
  panel: {
    width: "92%", maxWidth: navigationMetrics.panelMaxWidth,
    borderWidth: 1, borderRadius: navigationMetrics.panelRadius, padding: 16, gap: 8,
  },
  panelTitle: { fontWeight: "700", fontSize: 18, lineHeight: 24 },
  panelDescription: { fontSize: 15, lineHeight: 22 },
  footer: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 8 },
  footerButton: {
    minHeight: 44, paddingVertical: 10, paddingHorizontal: 16,
    borderWidth: 1, borderRadius: 10, alignItems: "center", justifyContent: "center",
  },
  footerButtonText: { fontSize: 16, fontWeight: "600" },
  menuItem: {
    minHeight: navigationMetrics.menuItemMinHeight, justifyContent: "center",
    paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8,
  },
  menuItemText: { fontSize: 16 },
  menuLabel: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 },
  menuLabelText: { fontSize: 13, fontWeight: "700" },
  separator: { height: 1, marginVertical: 6, marginHorizontal: 4 },
  shortcut: { paddingHorizontal: 12 },
  shortcutText: { fontSize: 13 },
  menubar: { borderWidth: 1, borderRadius: 12, padding: 4 },
  menubarRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  menubarTrigger: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingVertical: 10, borderWidth: 1, borderRadius: 8,
  },
  navList: { flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" },
  navListVertical: { flexDirection: "column", alignItems: "stretch", gap: 4 },
  navTrigger: {
    flexDirection: "row", alignItems: "center", gap: 6,
    minHeight: navigationMetrics.triggerMinHeight,
    paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderRadius: 8,
  },
  navContent: { borderWidth: 1, borderRadius: 12, padding: 8, marginTop: 6, gap: 2 },
  navLink: {
    minHeight: navigationMetrics.linkMinHeight, justifyContent: "center",
    paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderLeftWidth: 4,
  },
  navLinkText: { fontSize: 16 },
  toggleGroup: {
    flexDirection: "row", gap: 4, borderWidth: 1, borderRadius: 12,
    padding: 4, alignSelf: "flex-start",
  },
  toggleGroupVertical: {
    flexDirection: "column", gap: 4, borderWidth: 1, borderRadius: 12,
    padding: 4, alignSelf: "flex-start",
  },
  toggleGroupItem: {
    alignItems: "center", justifyContent: "center", paddingVertical: 10,
    borderWidth: 1, borderRadius: 8,
  },
  toggleGroupItemText: { fontWeight: "600" },
});
