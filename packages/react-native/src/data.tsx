import { createContext, forwardRef, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import {
  clampPaginationPage, paginationPageLabel, selectSelectedOption, selectTriggerText,
  tableNextSortDirection,
} from "@wrapcraft/core";
import type {
  DropdownMenuAlign, DropdownMenuItemVariant, PaginationSize, ScrollAreaOrientation,
  SelectOption, SelectSize, TableSize, TableSortDirection,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  dataMetrics, dataTriggerAccessibilityState, dropdownMenuItemColor,
  inputAccessibilityHint, paginationAccessibilityState, paginationLinkColors,
  paginationMetrics, scrollAreaDirection, selectMetrics,
  selectOptionAccessibilityState, tableMetrics,
} from "./logic.js";

/**
 * Data/navigation primitives on React Native. No DOM/CSS: DropdownMenu and
 * Select open native Modal panels (backdrop/Android back close), Table is
 * row/cell Views with header text, Pagination is >=44dp Pressables and
 * ScrollArea is a labelled ScrollView.
 */

function textNode(children: ReactNode, style: StyleProp<TextStyle>): ReactNode {
  return typeof children === "string" || typeof children === "number"
    ? <Text style={style}>{children}</Text> : children;
}

/* ------------------------------ DropdownMenu ------------------------------ */

interface DropdownMenuContextValue {
  open: boolean;
  disabled?: boolean;
  setOpen: (open: boolean) => void;
}
const DropdownMenuContext = /*#__PURE__*/ createContext<DropdownMenuContextValue | null>(null);

export interface DropdownMenuProps extends Omit<ViewProps, "style"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Web parity; native panel is centred. */
  align?: DropdownMenuAlign;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function DropdownMenu({
  open, defaultOpen, onOpenChange, align: _align, disabled, style, children, ...props
}: DropdownMenuProps) {
  const [internal, setInternal] = useState(Boolean(defaultOpen));
  const isOpen = open ?? internal;
  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <DropdownMenuContext.Provider value={{ open: isOpen, disabled, setOpen }}>
      <View {...props} style={style}>{children}</View>
    </DropdownMenuContext.Provider>
  );
}

export interface DropdownMenuTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const DropdownMenuTrigger = /*#__PURE__*/ forwardRef<View, DropdownMenuTriggerProps>(
  function DropdownMenuTrigger(
    { disabled, accessibilityLabel, style, children, ...props }, ref,
  ) {
    const ctx = useContext(DropdownMenuContext);
    const { tokens } = useWrapcraftTheme();
    const triggerDisabled = disabled ?? ctx?.disabled;
    const label = accessibilityLabel
      ?? (typeof children === "string" ? children : undefined);
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => { if (!triggerDisabled) ctx?.setOpen(!ctx.open); }}
        disabled={triggerDisabled}
        accessibilityRole="button" accessibilityLabel={label}
        accessibilityState={dataTriggerAccessibilityState(ctx?.open, triggerDisabled)}
        aria-expanded={ctx?.open ?? false} aria-haspopup="menu"
        style={[styles.trigger,
          { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
            opacity: triggerDisabled ? 0.55 : 1 }, style]}>
        {textNode(children, [styles.triggerText, { color: tokens.text }])}
        <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ color: tokens.muted }}>▾</Text>
      </Pressable>
    );
  },
);

export interface DropdownMenuContentProps extends Omit<ViewProps, "style"> {
  title?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function DropdownMenuContent({
  title, accessibilityLabel, style, children, ...props
}: DropdownMenuContentProps) {
  const ctx = useContext(DropdownMenuContext);
  const { tokens } = useWrapcraftTheme();
  if (!ctx?.open) return null;
  const close = () => ctx.setOpen(false);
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

export interface DropdownMenuItemProps extends Omit<ViewProps, "style"> {
  variant?: DropdownMenuItemVariant;
  disabled?: boolean;
  onSelect?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const DropdownMenuItem = /*#__PURE__*/ forwardRef<View, DropdownMenuItemProps>(
  function DropdownMenuItem(
    { variant = "default", disabled, onSelect, onPress, accessibilityLabel, style, children, ...props },
    ref,
  ) {
    const ctx = useContext(DropdownMenuContext);
    const { tokens } = useWrapcraftTheme();
    const label = accessibilityLabel
      ?? (typeof children === "string" ? children : undefined);
    return (
      <Pressable {...props} ref={ref as never}
        onPress={() => {
          if (disabled) return;
          onSelect?.(); onPress?.(); ctx?.setOpen(false);
        }}
        disabled={disabled}
        accessibilityRole="menuitem" accessibilityLabel={label}
        accessibilityState={{ disabled: Boolean(disabled) }}
        style={[styles.menuItem, { opacity: disabled ? 0.55 : 1 }, style]}>
        {textNode(children, [
          styles.menuItemText,
          { color: dropdownMenuItemColor(variant, tokens),
            fontWeight: variant === "destructive" ? "600" : "400" },
        ])}
      </Pressable>
    );
  },
);

export interface DropdownMenuLabelProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function DropdownMenuLabel({ style, children, ...props }: DropdownMenuLabelProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} style={[styles.menuLabel, style]}>
      {textNode(children, [styles.menuLabelText, { color: tokens.muted }])}
    </View>
  );
}

export interface DropdownMenuSeparatorProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
}
export function DropdownMenuSeparator({ style, ...props }: DropdownMenuSeparatorProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.separator, { backgroundColor: tokens.border }, style]} />
  );
}

export interface DropdownMenuShortcutProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function DropdownMenuShortcut({ style, children, ...props }: DropdownMenuShortcutProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.shortcut, style]}>
      {textNode(children, [styles.shortcutText, { color: tokens.muted }])}
    </View>
  );
}

/* --------------------------------- Select --------------------------------- */

export interface SelectProps extends Omit<ViewProps, "style"> {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  size?: SelectSize;
  /** Web parity; native has no form submission. */
  name?: string;
  style?: StyleProp<ViewStyle>;
}
/** Combobox trigger opening a Modal radio option list with grouped options. */
export function Select({
  label, description, error, required, disabled, options, value, defaultValue,
  onValueChange, placeholder = "Select an option", size = "md", name: _name,
  accessibilityLabel, accessibilityHint, style, ...props
}: SelectProps) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(defaultValue ?? "");
  const currentValue = value ?? internal;
  const [open, setOpen] = useState(false);
  const metrics = selectMetrics[size];
  const selected = selectSelectedOption(options, currentValue);
  const hint = accessibilityHint ?? inputAccessibilityHint(description, error);
  const commit = (option: SelectOption) => {
    if (option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onValueChange?.(option.value);
    setOpen(false);
  };
  let lastGroup: string | undefined;
  return (
    <View {...props} style={[styles.field, { opacity: disabled ? 0.55 : 1 }, style]}>
      {label ? (
        <Text style={[styles.label, { color: tokens.text }]}>
          {label}
          {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
        </Text>
      ) : null}
      {description ? (
        <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text>
      ) : null}
      <Pressable
        onPress={() => { if (!disabled) setOpen(true); }}
        disabled={disabled} hitSlop={metrics.hitSlop}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={hint}
        accessibilityState={dataTriggerAccessibilityState(open, disabled)}
        accessibilityValue={{ text: selectTriggerText(options, currentValue, placeholder) }}
        aria-expanded={open} aria-haspopup="listbox"
        aria-invalid={error ? true : undefined} aria-required={required || undefined}
        style={[styles.selectTrigger, {
          minHeight: metrics.minHeight, paddingHorizontal: metrics.paddingHorizontal,
          backgroundColor: tokens.surfaceRaised,
          borderColor: error ? tokens.danger : tokens.border,
        }]}>
        <Text style={{
          color: selected ? tokens.text : tokens.muted, fontSize: metrics.fontSize, flex: 1,
        }}>
          {selectTriggerText(options, currentValue, placeholder)}
        </Text>
        <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ color: tokens.muted }}>▾</Text>
      </Pressable>
      {error ? (
        <Text accessibilityLiveRegion="polite" role="alert"
          style={[styles.error, { color: tokens.danger }]}>{error}</Text>
      ) : null}
      {open ? (
        <Modal visible transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={styles.backdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={`Close ${label ?? "select"}`} />
            <View accessibilityLabel={label}
              style={[styles.panel,
                { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }]}>
              {label ? (
                <Text accessibilityRole="header"
                  style={[styles.panelTitle, { color: tokens.text }]}>{label}</Text>
              ) : null}
              <ScrollView>
                {options.map((option) => {
                  const group = option.group && option.group !== lastGroup
                    ? option.group : undefined;
                  lastGroup = option.group;
                  const isSelected = option.value === currentValue;
                  return (
                    <View key={option.value}>
                      {group ? (
                        <Text style={[styles.groupLabel, { color: tokens.muted }]}>
                          {group}
                        </Text>
                      ) : null}
                      <Pressable
                        onPress={() => commit(option)}
                        disabled={option.disabled}
                        accessibilityRole="radio"
                        accessibilityLabel={option.label}
                        accessibilityState={selectOptionAccessibilityState(
                          isSelected, option.disabled)}
                        style={[styles.option, {
                          backgroundColor: isSelected ? tokens.surface : "transparent",
                          opacity: option.disabled ? 0.55 : 1,
                        }]}>
                        <Text accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                          style={[styles.check, { color: tokens.accent }]}>
                          {isSelected ? "✓" : ""}
                        </Text>
                        <Text style={{
                          color: tokens.text, fontSize: 16,
                          fontWeight: isSelected ? "700" : "400",
                        }}>{option.label}</Text>
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

/* ---------------------------------- Table --------------------------------- */

const TableContext = /*#__PURE__*/ createContext<{ size: TableSize; striped?: boolean }>(
  { size: "md" });

export interface TableProps extends Omit<ViewProps, "style"> {
  size?: TableSize;
  striped?: boolean;
  caption?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Row/cell Views in a horizontal ScrollView; caption names the data. */
export function Table({
  size = "md", striped, caption, accessibilityLabel, style, children, ...props
}: TableProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <TableContext.Provider value={{ size, striped }}>
      <View {...props} accessibilityLabel={accessibilityLabel ?? caption}
        style={[styles.tableWrapper,
          { borderColor: tokens.border, backgroundColor: tokens.surfaceRaised }, style]}>
        {caption ? (
          <Text accessibilityRole="header"
            style={[styles.caption, { color: tokens.text }]}>{caption}</Text>
        ) : null}
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>{children}</View>
        </ScrollView>
      </View>
    </TableContext.Provider>
  );
}

export interface TableCaptionProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TableCaption({ style, children, ...props }: TableCaptionProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} style={[styles.captionWrap, style]}>
      {textNode(children, [styles.caption, { color: tokens.text }])}
    </View>
  );
}

function tableSection(kind: "header" | "body" | "footer") {
  return function TableSection({
    style, children, ...props
  }: Omit<ViewProps, "style"> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
    const { tokens } = useWrapcraftTheme();
    return (
      <View {...props} style={[
        kind === "footer"
          ? { backgroundColor: tokens.surface, borderTopWidth: 1, borderTopColor: tokens.border }
          : undefined,
        style,
      ]}>{children}</View>
    );
  };
}
export type TableHeaderProps = Omit<ViewProps, "style"> & {
  style?: StyleProp<ViewStyle>; children?: ReactNode;
};
export const TableHeader = tableSection("header");
export type TableBodyProps = TableHeaderProps;
export const TableBody = tableSection("body");
export type TableFooterProps = TableHeaderProps;
export const TableFooter = tableSection("footer");

export interface TableRowProps extends Omit<ViewProps, "style"> {
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TableRow({ selected, style, children, ...props }: TableRowProps) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityState={{ selected: Boolean(selected) }}
      style={[styles.tableRow, {
        borderBottomColor: tokens.border,
        backgroundColor: selected ? tokens.surface : "transparent",
        borderLeftWidth: selected ? 4 : 0,
        borderLeftColor: selected ? tokens.accent : "transparent",
      }, style]}>
      {children}
    </View>
  );
}

export interface TableHeadProps extends Omit<ViewProps, "style"> {
  sortDirection?: TableSortDirection;
  onSortChange?: (direction: TableSortDirection) => void;
  /** Web parity; native headers are text. */
  scope?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TableHead({
  sortDirection, onSortChange, scope: _scope, accessibilityLabel, style, children, ...props
}: TableHeadProps) {
  const { tokens } = useWrapcraftTheme();
  const { size } = useContext(TableContext);
  const metrics = tableMetrics[size];
  const sortable = sortDirection !== undefined || onSortChange !== undefined;
  const label = accessibilityLabel ?? (typeof children === "string"
    ? `Sort by ${children}${sortDirection && sortDirection !== "none"
        ? `, currently ${sortDirection}` : ""}` : undefined);
  const content = (
    <>
      {textNode(children, [styles.headText,
        { color: tokens.text, fontSize: metrics.fontSize }])}
      {sortable ? (
        <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ color: tokens.muted }}>
          {sortDirection === "ascending" ? " ↑"
            : sortDirection === "descending" ? " ↓" : " ↕"}
        </Text>
      ) : null}
    </>
  );
  const cellStyle: StyleProp<ViewStyle> = [styles.cell, {
    paddingVertical: metrics.paddingVertical,
    paddingHorizontal: metrics.paddingHorizontal,
    backgroundColor: tokens.surface,
    borderBottomColor: tokens.border,
  }, style];
  if (!sortable) {
    return <View {...props} style={cellStyle}>{content}</View>;
  }
  return (
    <Pressable {...props} onPress={() => onSortChange?.(tableNextSortDirection(sortDirection))}
      accessibilityRole="button" accessibilityLabel={label} style={cellStyle}>
      {content}
    </Pressable>
  );
}

export interface TableCellProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function TableCell({ style, children, ...props }: TableCellProps) {
  const { tokens } = useWrapcraftTheme();
  const { size } = useContext(TableContext);
  const metrics = tableMetrics[size];
  return (
    <View {...props} style={[styles.cell, {
      paddingVertical: metrics.paddingVertical,
      paddingHorizontal: metrics.paddingHorizontal,
      borderBottomColor: tokens.border,
    }, style]}>
      {textNode(children, { color: tokens.text, fontSize: metrics.fontSize })}
    </View>
  );
}

/* ------------------------------- Pagination ------------------------------- */

const PaginationContext = /*#__PURE__*/ createContext<{ size: PaginationSize }>({ size: "md" });

export interface PaginationProps extends Omit<ViewProps, "style"> {
  size?: PaginationSize;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function Pagination({
  size = "md", accessibilityLabel = "Pagination", style, children, ...props
}: PaginationProps) {
  return (
    <PaginationContext.Provider value={{ size }}>
      <View {...props} accessibilityLabel={accessibilityLabel} style={style}>
        {children}
      </View>
    </PaginationContext.Provider>
  );
}

export interface PaginationContentProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function PaginationContent({ style, children, ...props }: PaginationContentProps) {
  return <View {...props} style={[styles.paginationContent, style]}>{children}</View>;
}

export interface PaginationItemProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function PaginationItem({ style, children, ...props }: PaginationItemProps) {
  return <View {...props} style={style}>{children}</View>;
}

export interface PaginationLinkProps extends Omit<ViewProps, "style"> {
  page?: number;
  current?: boolean;
  disabled?: boolean;
  /** Web parity; native navigation is the app's job via onPageChange/onPress. */
  href?: string;
  onPageChange?: (page: number) => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function PaginationLink({
  page, current, disabled, href: _href, onPageChange, onPress,
  accessibilityLabel, style, children, ...props
}: PaginationLinkProps) {
  const { tokens } = useWrapcraftTheme();
  const { size } = useContext(PaginationContext);
  const metrics = paginationMetrics[size];
  const colors = paginationLinkColors(Boolean(current), tokens);
  const label = accessibilityLabel
    ?? (page !== undefined ? paginationPageLabel(page, current) : undefined);
  return (
    <Pressable {...props}
      onPress={() => {
        if (disabled) return;
        if (page !== undefined) onPageChange?.(page);
        onPress?.();
      }}
      disabled={disabled} hitSlop={metrics.hitSlop}
      accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={paginationAccessibilityState(current, disabled)}
      aria-current={current ? "page" : undefined}
      style={[styles.paginationLink, {
        minHeight: metrics.minHeight, minWidth: metrics.minWidth,
        backgroundColor: colors.backgroundColor, borderColor: colors.borderColor,
        opacity: disabled ? 0.55 : 1,
      }, style]}>
      {textNode(children ?? page, {
        color: colors.color, fontSize: metrics.fontSize,
        fontWeight: current ? "700" : "600",
      })}
    </Pressable>
  );
}

export interface PaginationPreviousProps extends Omit<PaginationLinkProps, "page" | "children"> {
  page?: number;
  totalPages?: number;
  children?: ReactNode;
}
export function PaginationPrevious({
  page = 1, totalPages, children, accessibilityLabel = "Previous page", ...props
}: PaginationPreviousProps) {
  return (
    <PaginationLink {...props} page={clampPaginationPage(page - 1, totalPages)}
      accessibilityLabel={accessibilityLabel}
      disabled={props.disabled ?? page <= 1}>
      {`‹ ${typeof children === "string" ? children : "Previous"}`}
    </PaginationLink>
  );
}

export interface PaginationNextProps extends Omit<PaginationLinkProps, "page" | "children"> {
  page?: number;
  totalPages?: number;
  children?: ReactNode;
}
export function PaginationNext({
  page = 1, totalPages, children, accessibilityLabel = "Next page", ...props
}: PaginationNextProps) {
  return (
    <PaginationLink {...props} page={clampPaginationPage(page + 1, totalPages)}
      accessibilityLabel={accessibilityLabel}
      disabled={props.disabled ?? (totalPages !== undefined && page >= totalPages)}>
      {`${typeof children === "string" ? children : "Next"} ›`}
    </PaginationLink>
  );
}

export interface PaginationEllipsisProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
}
export function PaginationEllipsis({ style, ...props }: PaginationEllipsisProps) {
  const { tokens } = useWrapcraftTheme();
  const { size } = useContext(PaginationContext);
  const metrics = paginationMetrics[size];
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.ellipsis,
        { minHeight: metrics.minHeight, minWidth: metrics.minWidth }, style]}>
      <Text style={{ color: tokens.muted, fontSize: metrics.fontSize }}>…</Text>
    </View>
  );
}

/* ------------------------------- ScrollArea ------------------------------- */

export interface ScrollAreaProps extends Omit<ViewProps, "style"> {
  label: string;
  orientation?: ScrollAreaOrientation;
  maxHeight?: number;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Labelled ScrollView; horizontal orientation scrolls sideways. */
export function ScrollArea({
  label, orientation = "vertical", maxHeight, maxWidth,
  accessibilityLabel, style, children, ...props
}: ScrollAreaProps) {
  const { tokens } = useWrapcraftTheme();
  const direction = scrollAreaDirection(orientation);
  return (
    <View {...props} style={[styles.scrollArea,
      { borderColor: tokens.border, backgroundColor: tokens.surfaceRaised,
        maxHeight, maxWidth }, style]}>
      <ScrollView
        horizontal={direction.horizontal}
        showsHorizontalScrollIndicator={direction.showsHorizontalScrollIndicator}
        showsVerticalScrollIndicator={direction.showsVerticalScrollIndicator}
        accessibilityLabel={accessibilityLabel ?? label}
        style={{ maxHeight, maxWidth }}
        contentContainerStyle={styles.scrollContent}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = /*#__PURE__*/ StyleSheet.create({
  trigger: {
    minHeight: dataMetrics.menuTriggerMinHeight, borderWidth: 1, borderRadius: 10,
    paddingVertical: 10, paddingHorizontal: 16, flexDirection: "row",
    alignItems: "center", gap: 8, alignSelf: "flex-start",
  },
  triggerText: { fontSize: 16, fontWeight: "600" },
  backdrop: {
    flex: 1, justifyContent: "center", alignItems: "center", padding: 16,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  panel: {
    width: "92%", maxWidth: dataMetrics.panelMaxWidth, maxHeight: "85%",
    borderWidth: 1, borderRadius: dataMetrics.panelRadius, padding: 8,
  },
  panelTitle: { fontSize: 17, fontWeight: "700", paddingHorizontal: 12, paddingVertical: 8 },
  menuItem: {
    minHeight: dataMetrics.menuItemMinHeight, flexDirection: "row", alignItems: "center",
    gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8,
  },
  menuItemText: { fontSize: 16 },
  menuLabel: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 },
  menuLabelText: { fontSize: 13, fontWeight: "700" },
  separator: { height: 1, marginHorizontal: 8, marginVertical: 6 },
  shortcut: { marginLeft: "auto", paddingLeft: 16 },
  shortcutText: { fontSize: 13 },
  field: { gap: 6 },
  label: { fontSize: 16, fontWeight: "600" },
  description: { fontSize: 14 },
  error: { fontSize: 14, fontWeight: "600" },
  selectTrigger: {
    borderWidth: 1, borderRadius: 10, flexDirection: "row", alignItems: "center",
    gap: 12, paddingVertical: 10,
  },
  groupLabel: { fontSize: 13, fontWeight: "700", paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 },
  option: {
    minHeight: dataMetrics.selectOptionMinHeight, flexDirection: "row",
    alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 8,
  },
  check: { width: 16, fontWeight: "700" },
  tableWrapper: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  caption: { fontSize: 16, fontWeight: "700", paddingHorizontal: 16, paddingVertical: 14 },
  captionWrap: {},
  tableRow: { flexDirection: "row", borderBottomWidth: 1 },
  cell: { minWidth: 120, justifyContent: "center" },
  headText: { fontWeight: "700" },
  paginationContent: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  paginationLink: {
    borderWidth: 1, borderRadius: 10, alignItems: "center", justifyContent: "center",
    paddingHorizontal: 12, paddingVertical: 8,
  },
  ellipsis: { alignItems: "center", justifyContent: "center" },
  scrollArea: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  scrollContent: { padding: 16 },
});
