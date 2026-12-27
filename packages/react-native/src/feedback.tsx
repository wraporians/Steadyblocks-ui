import {
  createContext, forwardRef, useCallback, useContext, useEffect, useMemo,
  useRef, useState,
} from "react";
import type { ReactNode } from "react";
import { I18nManager, Pressable, StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from "react-native";
import {
  enqueueToast, isRtl, itemKind, markerIcon, resolveDirection,
  sanitizeToastDuration, toastDismissLabel, toastIcon, toastLive,
  toastQueueState,
} from "@wrapcraft/core";
import type {
  DirectionValue, EmptyHeadingLevel, EmptyVariant, ItemSize, ItemVariant,
  MarkerSize, MarkerVariant, ToastData, ToastPosition, ToastVariant,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  directionStyle, feedbackMetrics, itemAccessibilityState, itemColors,
  itemMetrics, markerColor, toastColors, toastViewportAnchor,
} from "./logic.js";

/**
 * Feedback primitives on React Native. No DOM/CSS: Empty/Item/Marker are
 * Views with Text, interactive items and empty/toast actions are >=44dp
 * Pressables, Direction publishes context + Yoga direction (it never calls
 * I18nManager.forceRTL), Toast is a live-region View with a queue provider.
 */

function textNode(children: ReactNode, style: StyleProp<TextStyle>): ReactNode {
  return typeof children === "string" || typeof children === "number"
    ? <Text style={style}>{children}</Text> : children;
}

/* ---------------------------------- Empty ---------------------------------- */

export interface EmptyProps extends Omit<ViewProps, "style"> {
  title: string;
  description?: string;
  variant?: EmptyVariant;
  headingLevel?: EmptyHeadingLevel;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** Web parity; on native the action opens via onAction (link role). */
  href?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Empty = /*#__PURE__*/ forwardRef<View, EmptyProps>(function Empty(
  { title, description, variant = "default", headingLevel: _headingLevel,
    icon, actionLabel, onAction, href, accessibilityLabel, style, children,
    ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityLiveRegion="polite"
      style={[styles.empty,
        variant === "outline" ? {
          backgroundColor: tokens.surface, borderColor: tokens.border,
          borderWidth: 1, borderStyle: "dashed",
        } : null, style]}>
      {icon ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={[styles.emptyIcon,
            { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          {textNode(icon, { color: tokens.muted, fontSize: 22 })}
        </View>
      ) : null}
      <Text accessibilityRole="header"
        style={[styles.emptyTitle, { color: tokens.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.emptyDescription, { color: tokens.muted }]}>
          {description}
        </Text>
      ) : null}
      {actionLabel ? (
        <Pressable onPress={onAction}
          accessibilityRole={href ? "link" : "button"}
          accessibilityLabel={actionLabel}
          style={[styles.emptyAction, { backgroundColor: tokens.accent }]}>
          <Text style={[styles.bold, { color: tokens.onAccent }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      {children}
    </View>
  );
});

export interface EmptyActionProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function EmptyAction({ style, children, ...props }: EmptyActionProps) {
  return <View {...props} style={[styles.emptyActions, style]}>{children}</View>;
}

/* ----------------------------------- Item ----------------------------------- */

export interface ItemGroupProps extends Omit<ViewProps, "style"> {
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function ItemGroup({
  label, accessibilityLabel, style, children, ...props
}: ItemGroupProps) {
  return (
    <View {...props} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.itemGroup, style]}>{children}</View>
  );
}

export interface ItemProps extends Omit<ViewProps, "style"> {
  title?: string;
  description?: string;
  meta?: string;
  media?: ReactNode;
  variant?: ItemVariant;
  size?: ItemSize;
  href?: string;
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  actions?: ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Item = /*#__PURE__*/ forwardRef<View, ItemProps>(function Item(
  { title, description, meta, media, variant = "default", size = "md", href,
    onPress, selected, disabled, actions, accessibilityLabel, style, children,
    ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const kind = itemKind(href, Boolean(onPress));
  const colors = itemColors(variant, selected, tokens);
  const metrics = itemMetrics[size];
  const body = (
    <>
      {media ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={[styles.itemMedia,
            { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          {textNode(media, { color: tokens.muted })}
        </View>
      ) : null}
      <View style={styles.itemContent}>
        {title ? (
          <Text style={[styles.itemTitle, selected ? styles.bold : null,
            { color: tokens.text }]}>{title}</Text>
        ) : null}
        {description ? (
          <Text style={{ color: tokens.muted }}>{description}</Text>
        ) : null}
        {meta ? <Text style={[styles.meta, { color: tokens.muted }]}>{meta}</Text> : null}
        {selected ? (
          <Text style={[styles.selected, { color: tokens.accent }]}>✓ Selected</Text>
        ) : null}
        {children}
      </View>
    </>
  );
  const mainStyle: StyleProp<ViewStyle> = [styles.itemMain, {
    minHeight: metrics.minHeight,
    paddingVertical: metrics.paddingVertical,
    paddingHorizontal: metrics.paddingHorizontal,
    opacity: disabled ? 0.55 : 1,
  }];
  return (
    <View {...props} ref={ref}
      style={[styles.item, {
        backgroundColor: colors.backgroundColor,
        borderColor: colors.borderColor,
        borderWidth: variant === "outline" || selected ? 1 : 0,
      }, style]}>
      {kind === "static" ? (
        <View accessibilityLabel={accessibilityLabel} style={mainStyle}>{body}</View>
      ) : (
        <Pressable onPress={onPress} disabled={disabled}
          hitSlop={metrics.hitSlop}
          accessibilityRole={kind === "link" ? "link" : "button"}
          accessibilityLabel={accessibilityLabel ?? title}
          accessibilityState={itemAccessibilityState(selected, disabled)}
          style={mainStyle}>{body}</Pressable>
      )}
      {actions ? <View style={styles.itemActions}>{actions}</View> : null}
    </View>
  );
});

function itemTextPart(fontWeight: "600" | "400", muted = false) {
  return function ItemTextPart({
    style, children, ...props
  }: Omit<ViewProps, "style"> & {
    style?: StyleProp<TextStyle>; children?: ReactNode;
  }) {
    const { tokens } = useWrapcraftTheme();
    return (
      <Text {...props}
        style={[{ fontWeight, color: muted ? tokens.muted : tokens.text }, style]}>
        {children}
      </Text>
    );
  };
}
export const ItemTitle = itemTextPart("600");
export const ItemDescription = itemTextPart("400", true);
export function ItemMedia({
  style, children, ...props
}: Omit<ViewProps, "style"> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View {...props} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.itemMedia,
        { backgroundColor: tokens.surface, borderColor: tokens.border }, style]}>
      {textNode(children, { color: tokens.muted })}
    </View>
  );
}
export function ItemContent({
  style, children, ...props
}: Omit<ViewProps, "style"> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return <View {...props} style={[styles.itemContent, style]}>{children}</View>;
}
export function ItemActions({
  style, children, ...props
}: Omit<ViewProps, "style"> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return <View {...props} style={[styles.itemActions, style]}>{children}</View>;
}

/* ---------------------------------- Marker ---------------------------------- */

export interface MarkerProps extends Omit<ViewProps, "style"> {
  label?: string;
  variant?: MarkerVariant;
  size?: MarkerSize;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Marker = /*#__PURE__*/ forwardRef<View, MarkerProps>(function Marker(
  { label, variant = "default", size = "md", accessibilityLabel, style,
    children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const color = markerColor(variant, tokens);
  const text = label ?? (typeof children === "string" ? children : undefined);
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? text}
      style={[styles.marker, style]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.markerIcon, { borderColor: color },
          size === "sm" ? styles.markerIconSm : null]}>
        <Text style={[styles.markerGlyph, { color }]}>{markerIcon(variant)}</Text>
      </View>
      <Text style={[styles.markerLabel,
        { color, fontSize: size === "sm" ? 13 : 15 }]}>
        {label ?? children}
      </Text>
    </View>
  );
});

/* --------------------------------- Direction --------------------------------- */

export interface DirectionContextValue { dir: DirectionValue; isRTL: boolean }
const DirectionContext = /*#__PURE__*/ createContext<DirectionContextValue | null>(null);

export interface DirectionProviderProps extends Omit<ViewProps, "style"> {
  /**
   * Defaults to the app's current I18nManager.isRTL. This provider never
   * calls I18nManager.forceRTL: flipping a running app requires a reload
   * and is the app's startup decision, not a component's.
   */
  dir?: DirectionValue;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function DirectionProvider({
  dir, style, children, ...props
}: DirectionProviderProps) {
  const resolved = resolveDirection(dir, I18nManager.isRTL ? "rtl" : "ltr");
  const value = useMemo<DirectionContextValue>(
    () => ({ dir: resolved, isRTL: isRtl(resolved) }), [resolved],
  );
  return (
    <DirectionContext.Provider value={value}>
      <View {...props} style={[directionStyle(resolved), style]}>{children}</View>
    </DirectionContext.Provider>
  );
}
export const Direction = DirectionProvider;

export function useDirection(): DirectionContextValue {
  const ctx = useContext(DirectionContext);
  if (ctx) return ctx;
  const dir: DirectionValue = I18nManager.isRTL ? "rtl" : "ltr";
  return { dir, isRTL: isRtl(dir) };
}

/* ----------------------------------- Toast ----------------------------------- */

export interface ToastProps extends Omit<ViewProps, "style"> {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  dismissLabel?: string;
  onDismiss?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/**
 * Live-region toast. No hover on native: the timer pauses while the
 * action/dismiss control is focused or pressed, then resumes.
 */
export const Toast = /*#__PURE__*/ forwardRef<View, ToastProps>(function Toast(
  { title, description, variant = "info", duration, dismissLabel, onDismiss,
    actionLabel, onAction, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const colors = toastColors(variant, tokens);
  const total = sanitizeToastDuration(duration);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(total);
  const startedRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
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
    setPaused(false);
    startTimer();
  }, [startTimer]);
  useEffect(() => {
    remainingRef.current = total;
    startTimer();
    return clearTimer;
  }, [total, startTimer, clearTimer]);
  void paused;
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel
        ?? (description ? `${title}. ${description}` : title)}
      accessibilityLiveRegion={toastLive(variant)}
      style={[styles.toast, {
        backgroundColor: tokens.surfaceRaised,
        borderColor: tokens.border,
        borderStartColor: colors.accentColor,
      }, style]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.toastIcon, { backgroundColor: colors.iconBackgroundColor }]}>
        <Text style={[styles.bold, { color: colors.iconColor }]}>
          {toastIcon(variant)}
        </Text>
      </View>
      <View style={styles.toastBody}>
        <Text style={[styles.toastTitle, { color: tokens.text }]}>{title}</Text>
        {description ? (
          <Text style={{ color: tokens.muted }}>{description}</Text>
        ) : null}
        {children}
        {actionLabel ? (
          <Pressable onPress={onAction} onPressIn={pause} onPressOut={resume}
            onFocus={pause} onBlur={resume}
            accessibilityRole="button" accessibilityLabel={actionLabel}
            style={styles.toastAction}>
            <Text style={[styles.bold, { color: tokens.accent }]}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable onPress={onDismiss} onPressIn={pause} onPressOut={resume}
          onFocus={pause} onBlur={resume}
          accessibilityRole="button"
          accessibilityLabel={dismissLabel ?? toastDismissLabel(title)}
          style={styles.toastDismiss}>
          <Text accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ color: tokens.muted, fontSize: 18 }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

export interface ToastViewportProps extends Omit<ViewProps, "style"> {
  label?: string;
  position?: ToastPosition;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function ToastViewport({
  label = "Notifications", position = "bottom-end", accessibilityLabel,
  style, children, ...props
}: ToastViewportProps) {
  const { dir } = useDirection();
  return (
    <View {...props} pointerEvents="box-none"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.toastViewport, toastViewportAnchor(position, dir), style]}>
      {children}
    </View>
  );
}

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
  maxToasts?: number;
  label?: string;
  children?: ReactNode;
}
export function ToastProvider({
  position = "bottom-end", maxToasts, label = "Notifications", children,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const callbacksRef = useRef(
    new Map<string, { onAction?: () => void; onDismiss?: () => void }>(),
  );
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
      <ToastViewport label={label} position={position}>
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

const styles = /*#__PURE__*/ StyleSheet.create({
  bold: { fontWeight: "700" },
  empty: {
    alignItems: "center", gap: 8, paddingVertical: 32, paddingHorizontal: 24,
    borderRadius: 16,
  },
  emptyIcon: {
    width: feedbackMetrics.emptyIconSize, height: feedbackMetrics.emptyIconSize,
    borderRadius: 999, borderWidth: 1, alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  emptyDescription: { textAlign: "center", lineHeight: 22, maxWidth: 420 },
  emptyAction: {
    minHeight: feedbackMetrics.actionMinHeight, borderRadius: 10,
    paddingHorizontal: 16, alignItems: "center", justifyContent: "center",
    marginTop: 8,
  },
  emptyActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  itemGroup: { gap: 8 },
  item: { flexDirection: "row", alignItems: "center", borderRadius: 12 },
  itemMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  itemMedia: {
    width: 40, height: 40, borderRadius: 10, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  itemContent: { flex: 1, gap: 2 },
  itemTitle: { fontWeight: "600", fontSize: 16 },
  meta: { fontSize: 13 },
  selected: { fontSize: 13, fontWeight: "700" },
  itemActions: { flexDirection: "row", alignItems: "center", gap: 8, paddingEnd: 12 },
  marker: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
  markerIcon: {
    width: 18, height: 18, borderRadius: 999, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  markerIconSm: { width: 16, height: 16 },
  markerGlyph: { fontSize: 11, fontWeight: "700", lineHeight: 13 },
  markerLabel: { fontWeight: "600" },
  toastViewport: {
    position: "absolute", gap: 8, maxWidth: 384, width: "92%", zIndex: 60,
  },
  toast: {
    flexDirection: "row", alignItems: "flex-start", gap: 10, borderWidth: 1,
    borderStartWidth: 4, borderRadius: feedbackMetrics.toastRadius,
    paddingVertical: 12, paddingHorizontal: 14,
  },
  toastIcon: {
    width: 22, height: 22, borderRadius: 999, alignItems: "center",
    justifyContent: "center", marginTop: 2,
  },
  toastBody: { flex: 1, gap: 2 },
  toastTitle: { fontWeight: "700", fontSize: 16 },
  toastAction: {
    minHeight: feedbackMetrics.actionMinHeight, justifyContent: "center",
    alignSelf: "flex-start", paddingHorizontal: 6, marginStart: -6,
  },
  toastDismiss: {
    minWidth: feedbackMetrics.dismissMinWidth,
    minHeight: feedbackMetrics.dismissMinHeight,
    alignItems: "center", justifyContent: "center", borderRadius: 8,
  },
});
