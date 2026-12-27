import { createContext, forwardRef, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import type { DrawerSide, OverlayAlign, OverlaySide, SheetSide } from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  drawerHandleMetrics, overlayAccessibilityState, overlayMetrics, overlayPanelAlignment,
  overlayPanelRadius, tooltipAccessibilityHint,
} from "./logic.js";

/**
 * Overlay primitives on React Native. There is no hover and no DOM focus
 * trap: triggers are Pressables (>=44dp, accessibilityState expanded) and
 * content renders in a native Modal whose backdrop press and Android back
 * (onRequestClose) close it. Tooltip/HoverCard open on press, honestly —
 * keep their content non-essential. The drawer handle is visual only.
 */

interface OverlayContextValue {
  open: boolean;
  disabled?: boolean;
  side: OverlaySide;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

function useOverlayState(opts: {
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; disabled?: boolean;
}) {
  const [internal, setInternal] = useState(Boolean(opts.defaultOpen));
  const isOpen = opts.open ?? internal;
  const setOpen = (next: boolean) => {
    if (opts.disabled && next) return;
    if (opts.open === undefined) setInternal(next);
    opts.onOpenChange?.(next);
  };
  return { isOpen, setOpen, toggle: () => setOpen(!isOpen) };
}

export interface OverlayRootProps extends Omit<ViewProps, "style"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: OverlaySide;
  align?: OverlayAlign;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

function makeRoot(
  Context: React.Context<OverlayContextValue | null>, defaultSide: OverlaySide,
) {
  return function OverlayRoot({
    open, defaultOpen, onOpenChange, side = defaultSide, disabled, style, children, ...props
  }: OverlayRootProps) {
    const state = useOverlayState({ open, defaultOpen, onOpenChange, disabled });
    return (
      <Context.Provider value={{ open: state.isOpen, disabled, side, setOpen: state.setOpen, toggle: state.toggle }}>
        <View {...props} style={style}>{children}</View>
      </Context.Provider>
    );
  };
}

const PopoverContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);
const TooltipContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);
const HoverCardContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);
const SheetContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);
const DrawerContext = /*#__PURE__*/ createContext<OverlayContextValue | null>(null);

export type PopoverProps = OverlayRootProps;
export const Popover = makeRoot(PopoverContext, "bottom");
export type TooltipProps = OverlayRootProps & {
  /** Accepted for web parity; native opens on press, so delays do not apply. */
  openDelay?: number;
  closeDelay?: number;
};
export const Tooltip = makeRoot(TooltipContext, "top");
export type HoverCardProps = OverlayRootProps & {
  /** Accepted for web parity; native opens on press, so delays do not apply. */
  openDelay?: number;
  closeDelay?: number;
};
export const HoverCard = makeRoot(HoverCardContext, "bottom");
export type SheetProps = Omit<OverlayRootProps, "side"> & { side?: SheetSide };
export const Sheet = makeRoot(SheetContext, "right");
export type DrawerProps = Omit<OverlayRootProps, "side"> & { side?: DrawerSide };
export const Drawer = makeRoot(DrawerContext, "bottom");

export interface OverlayTriggerProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  /** Tooltip hint text, also exposed as the trigger accessibilityHint. */
  hint?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

function Trigger(
  ctx: OverlayContextValue | null, mode: "toggle" | "open",
  { disabled, hint, accessibilityLabel, style, children, ...props }: OverlayTriggerProps,
  ref: React.Ref<View>,
) {
  const { tokens } = useWrapcraftTheme();
  const triggerDisabled = disabled ?? ctx?.disabled;
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => { if (triggerDisabled) return; if (mode === "toggle") ctx?.toggle(); else ctx?.setOpen(true); }}
      disabled={triggerDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={tooltipAccessibilityHint(hint)}
      accessibilityState={overlayAccessibilityState(ctx?.open, triggerDisabled)}
      aria-expanded={ctx?.open ?? false}
      aria-haspopup="dialog"
      style={[
        styles.trigger,
        { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border, opacity: triggerDisabled ? 0.55 : 1 },
        style,
      ]}>
      {typeof children === "string"
        ? <Text style={[styles.triggerText, { color: tokens.text }]}>{children}</Text>
        : children}
    </Pressable>
  );
}

export type PopoverTriggerProps = OverlayTriggerProps;
export const PopoverTrigger = /*#__PURE__*/ forwardRef<View, PopoverTriggerProps>(function PopoverTrigger(props, ref) {
  return Trigger(useContext(PopoverContext), "toggle", props, ref);
});
export type TooltipTriggerProps = OverlayTriggerProps;
export const TooltipTrigger = /*#__PURE__*/ forwardRef<View, TooltipTriggerProps>(function TooltipTrigger(props, ref) {
  return Trigger(useContext(TooltipContext), "toggle", props, ref);
});
export type HoverCardTriggerProps = OverlayTriggerProps & { href?: string };
export const HoverCardTrigger = /*#__PURE__*/ forwardRef<View, HoverCardTriggerProps>(function HoverCardTrigger(
  { href: _href, ...props }, ref,
) {
  // href is web parity only: navigation stays the app's job via onPress in children.
  return Trigger(useContext(HoverCardContext), "toggle", props, ref);
});
export type SheetTriggerProps = OverlayTriggerProps;
export const SheetTrigger = /*#__PURE__*/ forwardRef<View, SheetTriggerProps>(function SheetTrigger(props, ref) {
  return Trigger(useContext(SheetContext), "open", props, ref);
});
export type DrawerTriggerProps = OverlayTriggerProps;
export const DrawerTrigger = /*#__PURE__*/ forwardRef<View, DrawerTriggerProps>(function DrawerTrigger(props, ref) {
  return Trigger(useContext(DrawerContext), "open", props, ref);
});

export interface OverlayContentProps extends Omit<ViewProps, "style"> {
  /** Sheet/Drawer: required accessible name. Popover/HoverCard: panel label. */
  title?: string;
  description?: string;
  footer?: ReactNode;
  side?: OverlaySide;
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

function Content(
  kind: "popover" | "tooltip" | "hover-card" | "sheet" | "drawer",
  ctx: OverlayContextValue | null,
  { title, description, footer, side, closeLabel, accessibilityLabel, style, children, ...props }: OverlayContentProps,
) {
  const { tokens } = useWrapcraftTheme();
  if (!ctx?.open) return null;
  const resolvedSide = side ?? ctx.side;
  const alignment = overlayPanelAlignment(resolvedSide);
  const modal = kind === "sheet" || kind === "drawer";
  const panelStyle: ViewStyle = modal
    ? {
        ...overlayPanelRadius(resolvedSide),
        ...(resolvedSide === "left" || resolvedSide === "right"
          ? { width: "85%", maxWidth: overlayMetrics.panelMaxWidth, height: "100%" }
          : { width: "100%", maxHeight: "85%" }),
      }
    : { borderRadius: overlayMetrics.panelRadius, maxWidth: overlayMetrics.panelMaxWidth, width: "92%" };
  const close = () => ctx.setOpen(false);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}
      accessibilityViewIsModal={modal}>
      <View style={[styles.backdrop, { justifyContent: alignment.justifyContent, alignItems: alignment.alignItems }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={closeLabel ?? `Close ${kind}`}
        />
        <View
          {...props}
          accessible={kind === "tooltip"}
          accessibilityRole={kind === "tooltip" ? "text" : undefined}
          accessibilityLiveRegion={kind === "tooltip" ? "polite" : undefined}
          accessibilityLabel={accessibilityLabel ?? title}
          style={[
            styles.panel, panelStyle,
            {
              backgroundColor: kind === "tooltip" ? tokens.text : tokens.surfaceRaised,
              borderColor: tokens.border,
            },
            style,
          ]}>
          {kind === "drawer" ? (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.handle, { backgroundColor: tokens.border }]}
            />
          ) : null}
          {title || modal ? (
            <View style={styles.header}>
              <View style={styles.headerText}>
                {title ? (
                  <Text accessibilityRole="header" style={[styles.title, { color: tokens.text }]}>{title}</Text>
                ) : null}
                {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
              </View>
              {kind !== "tooltip" ? (
                <Pressable
                  onPress={close}
                  accessibilityRole="button"
                  accessibilityLabel={closeLabel ?? `Close ${kind}`}
                  style={styles.close}>
                  <Text style={{ color: tokens.text, fontSize: 20 }}>×</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          <ScrollView>
            {typeof children === "string" ? (
              <Text style={{
                color: kind === "tooltip" ? tokens.surfaceRaised : tokens.text,
                fontSize: 15, lineHeight: 22,
              }}>{children}</Text>
            ) : children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

export type PopoverContentProps = OverlayContentProps;
export function PopoverContent(props: PopoverContentProps) {
  return Content("popover", useContext(PopoverContext), props);
}
export type TooltipContentProps = OverlayContentProps;
export function TooltipContent(props: TooltipContentProps) {
  return Content("tooltip", useContext(TooltipContext), props);
}
export type HoverCardContentProps = OverlayContentProps;
export function HoverCardContent(props: HoverCardContentProps) {
  return Content("hover-card", useContext(HoverCardContext), props);
}
export type SheetContentProps = OverlayContentProps & { title: string; side?: SheetSide };
export function SheetContent(props: SheetContentProps) {
  return Content("sheet", useContext(SheetContext), props);
}
export type DrawerContentProps = OverlayContentProps & { title: string; side?: DrawerSide };
export function DrawerContent(props: DrawerContentProps) {
  return Content("drawer", useContext(DrawerContext), props);
}

export type OverlayCloseProps = OverlayTriggerProps;
function Close(
  ctx: OverlayContextValue | null, props: OverlayCloseProps, ref: React.Ref<View>,
) {
  const { tokens } = useWrapcraftTheme();
  const { disabled, accessibilityLabel, style, children, ...rest } = props;
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...rest}
      ref={ref as never}
      onPress={() => ctx?.setOpen(false)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={[
        styles.trigger,
        { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border, opacity: disabled ? 0.55 : 1 },
        style,
      ]}>
      {typeof children === "string"
        ? <Text style={[styles.triggerText, { color: tokens.text }]}>{children}</Text>
        : children}
    </Pressable>
  );
}

export type PopoverCloseProps = OverlayCloseProps;
export const PopoverClose = /*#__PURE__*/ forwardRef<View, PopoverCloseProps>(function PopoverClose(props, ref) {
  return Close(useContext(PopoverContext), props, ref);
});
export type SheetCloseProps = OverlayCloseProps;
export const SheetClose = /*#__PURE__*/ forwardRef<View, SheetCloseProps>(function SheetClose(props, ref) {
  return Close(useContext(SheetContext), props, ref);
});
export type DrawerCloseProps = OverlayCloseProps;
export const DrawerClose = /*#__PURE__*/ forwardRef<View, DrawerCloseProps>(function DrawerClose(props, ref) {
  return Close(useContext(DrawerContext), props, ref);
});

const styles = /*#__PURE__*/ StyleSheet.create({
  trigger: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    minHeight: overlayMetrics.triggerMinHeight,
    paddingVertical: overlayMetrics.triggerPaddingVertical,
    paddingHorizontal: overlayMetrics.triggerPaddingHorizontal,
    borderWidth: 1, borderRadius: 10, alignSelf: "flex-start",
  },
  triggerText: { fontWeight: "600", fontSize: 15, lineHeight: 20 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.48)", padding: 12 },
  panel: { borderWidth: 1, padding: overlayMetrics.panelPadding, gap: 8 },
  handle: {
    width: drawerHandleMetrics.width, height: drawerHandleMetrics.height,
    borderRadius: drawerHandleMetrics.radius, alignSelf: "center", marginBottom: 4,
  },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  headerText: { flex: 1, gap: 4 },
  title: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  description: { fontSize: 15, lineHeight: 22 },
  close: {
    width: overlayMetrics.closeSize, height: overlayMetrics.closeSize,
    alignItems: "center", justifyContent: "center", borderRadius: 10,
  },
  footer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8, paddingTop: 8 },
});
