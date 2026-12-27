import { Children, Fragment, cloneElement, forwardRef, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PressableProps, StyleProp, TextProps, TextStyle, ViewProps, ViewStyle } from "react-native";
import { collapseBreadcrumbItems, isBreadcrumbEllipsis } from "@wrapcraft/core";
import type {
  BreadcrumbItemLike, ButtonGroupOrientation, KbdSize, TypographyElement, TypographyVariant,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  breadcrumbMetrics, breadcrumbPageAccessibilityState, buttonGroupChildRadius, buttonGroupDirection,
  kbdMetrics, nativeAspectRatio, typographyAccessibilityRole, typographyColor, typographyMetrics,
} from "./logic.js";

/* ------------------------------- AspectRatio ------------------------------ */

export interface AspectRatioProps extends Omit<ViewProps, "style"> {
  /** Width / height, e.g. 16 / 9 (default). Invalid values fall back to 16/9. */
  ratio?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Reserves the box before media loads; children fill it. */
export const AspectRatio = /*#__PURE__*/ forwardRef<View, AspectRatioProps>(function AspectRatio(
  { ratio, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View
      {...props}
      ref={ref}
      style={[
        styles.aspectRatio,
        { aspectRatio: nativeAspectRatio(ratio), backgroundColor: tokens.surface },
        style,
      ]}
    >
      <View style={StyleSheet.absoluteFill}>{children}</View>
    </View>
  );
});

/* ------------------------------- Breadcrumb ------------------------------- */

export interface BreadcrumbProps extends Omit<ViewProps, "style"> {
  /** Trail name for assistive tech. Default "Breadcrumb". */
  label?: string;
  /** Convenience trail; last item (or current: true) is the current page. */
  items?: BreadcrumbItemLike[];
  /** Collapse long trails to this many entries (first, ellipsis, tail). */
  maxItems?: number;
  separator?: string;
  /** Called with the pressed item in items mode (navigation is the app's job). */
  onNavigate?: (item: BreadcrumbItemLike) => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Breadcrumb = /*#__PURE__*/ forwardRef<View, BreadcrumbProps>(function Breadcrumb(
  { label = "Breadcrumb", items, maxItems, separator = "/", onNavigate, accessibilityLabel, style, children, ...props },
  ref,
) {
  const entries = items ? collapseBreadcrumbItems(items, maxItems) : null;
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label} style={style}>
      {entries ? (
        <BreadcrumbList>
          {entries.map((entry, index) => {
            const last = index === entries.length - 1;
            if (isBreadcrumbEllipsis(entry)) {
              return (
                <Fragment key={`ellipsis-${index}`}>
                  <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
                  <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
                </Fragment>
              );
            }
            const current = entry.current || last;
            return (
              <Fragment key={`${entry.label}-${index}`}>
                <BreadcrumbItem>
                  {current ? (
                    <BreadcrumbPage>{entry.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink onPress={() => onNavigate?.(entry)}>{entry.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {last ? null : <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      ) : (
        children
      )}
    </View>
  );
});

export interface BreadcrumbListProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const BreadcrumbList = /*#__PURE__*/ forwardRef<View, BreadcrumbListProps>(function BreadcrumbList(
  { style, children, ...props }, ref,
) {
  return (
    <View {...props} ref={ref} style={[styles.breadcrumbList, style]}>
      {children}
    </View>
  );
});

export interface BreadcrumbItemProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const BreadcrumbItem = /*#__PURE__*/ forwardRef<View, BreadcrumbItemProps>(function BreadcrumbItem(
  { style, children, ...props }, ref,
) {
  return (
    <View {...props} ref={ref} style={[styles.breadcrumbItem, style]}>
      {children}
    </View>
  );
});

export interface BreadcrumbLinkProps extends Omit<PressableProps, "children" | "style"> {
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: ReactNode;
}
/** Real link target: Pressable, accessibilityRole link, >=44dp. */
export const BreadcrumbLink = /*#__PURE__*/ forwardRef<View, BreadcrumbLinkProps>(function BreadcrumbLink(
  { accessibilityLabel, style, textStyle, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.breadcrumbTarget,
        { opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Text style={[{ color: tokens.muted, fontSize: breadcrumbMetrics.fontSize }, textStyle]}>{children}</Text>
    </Pressable>
  );
});

export interface BreadcrumbPageProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: ReactNode;
}
/** Current page: text, selected state + "Current page" hint, not pressable. */
export const BreadcrumbPage = /*#__PURE__*/ forwardRef<View, BreadcrumbPageProps>(function BreadcrumbPage(
  { accessibilityLabel, style, textStyle, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityLabel={label}
      accessibilityHint="Current page"
      accessibilityState={breadcrumbPageAccessibilityState()}
      style={[styles.breadcrumbTarget, style]}
    >
      <Text style={[{ color: tokens.text, fontSize: breadcrumbMetrics.fontSize, fontWeight: "600" }, textStyle]}>
        {children}
      </Text>
    </View>
  );
});

export interface BreadcrumbSeparatorProps extends TextProps { children?: ReactNode }
/** Decorative separator; hidden from VoiceOver/TalkBack. */
export const BreadcrumbSeparator = /*#__PURE__*/ forwardRef<Text, BreadcrumbSeparatorProps>(function BreadcrumbSeparator(
  { style, children = "/", ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <Text
      {...props}
      ref={ref}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.breadcrumbSeparator, { color: tokens.muted }, style as StyleProp<TextStyle>]}
    >
      {children}
    </Text>
  );
});

export interface BreadcrumbEllipsisProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/** Collapsed middle of a long trail; announced as "More pages". */
export const BreadcrumbEllipsis = /*#__PURE__*/ forwardRef<View, BreadcrumbEllipsisProps>(function BreadcrumbEllipsis(
  { style, children = "…", ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityLabel="More pages"
      style={[styles.breadcrumbTarget, styles.breadcrumbEllipsis, style]}
    >
      <Text style={{ color: tokens.muted, fontSize: breadcrumbMetrics.fontSize }}>{children}</Text>
    </View>
  );
});

/* ------------------------------- ButtonGroup ------------------------------ */

export interface ButtonGroupProps extends Omit<ViewProps, "style"> {
  orientation?: ButtonGroupOrientation;
  /** Accessible name for the group, e.g. "Text alignment". */
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
/**
 * Attached buttons: outer corners rounded, inner corners square, borders
 * overlap by 1dp. Children must accept a style prop (Wrapcraft Button/Toggle
 * do) and keep their own >=44dp targets and semantics.
 */
export const ButtonGroup = /*#__PURE__*/ forwardRef<View, ButtonGroupProps>(function ButtonGroup(
  { orientation = "horizontal", label, accessibilityLabel, style, children, ...props }, ref,
) {
  const kids = Children.toArray(children);
  return (
    <View
      {...props}
      ref={ref}
      accessibilityRole="toolbar"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.buttonGroup, { flexDirection: buttonGroupDirection(orientation) }, style]}
    >
      {kids.map((child, index) => {
        if (!isValidElement(child)) return child;
        const position =
          kids.length === 1 ? "only" : index === 0 ? "first" : index === kids.length - 1 ? "last" : "middle";
        const childProps = child.props as { style?: StyleProp<ViewStyle> };
        return cloneElement(child as ReactElement<{ style?: StyleProp<ViewStyle> }>, {
          style: [
            childProps.style,
            buttonGroupChildRadius(orientation, position),
            index > 0
              ? orientation === "vertical"
                ? { marginTop: -1 }
                : { marginLeft: -1 }
              : undefined,
          ],
        });
      })}
    </View>
  );
});

export interface ButtonGroupSeparatorProps extends Omit<ViewProps, "style"> {
  orientation?: ButtonGroupOrientation;
  style?: StyleProp<ViewStyle>;
}
/** Decorative divider between attached buttons; hidden from assistive tech. */
export const ButtonGroupSeparator = /*#__PURE__*/ forwardRef<View, ButtonGroupSeparatorProps>(function ButtonGroupSeparator(
  { orientation = "horizontal", style, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <View
      {...props}
      ref={ref}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        orientation === "vertical" ? styles.buttonGroupSeparatorVertical : styles.buttonGroupSeparator,
        { backgroundColor: tokens.border },
        style,
      ]}
    />
  );
});

/* ----------------------------------- Kbd ---------------------------------- */

export interface KbdProps extends Omit<ViewProps, "style"> {
  size?: KbdSize;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: ReactNode;
}
/** Keyboard key label. Plain text in a key cap — never a press target. */
export const Kbd = /*#__PURE__*/ forwardRef<View, KbdProps>(function Kbd(
  { size = "md", accessibilityLabel, style, textStyle, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const metrics = kbdMetrics[size];
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <View
      {...props}
      ref={ref}
      accessible={Boolean(label)}
      accessibilityLabel={label}
      style={[
        styles.kbd,
        {
          backgroundColor: tokens.surfaceRaised,
          borderColor: tokens.border,
          paddingVertical: metrics.paddingVertical,
          paddingHorizontal: metrics.paddingHorizontal,
        },
        style,
      ]}
    >
      <Text
        style={[
          { color: tokens.text, fontSize: metrics.fontSize, fontWeight: "600", fontFamily: "monospace" },
          textStyle,
        ]}
      >
        {children}
      </Text>
    </View>
  );
});

export interface KbdGroupProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const KbdGroup = /*#__PURE__*/ forwardRef<View, KbdGroupProps>(function KbdGroup(
  { style, children, ...props }, ref,
) {
  return (
    <View {...props} ref={ref} style={[styles.kbdGroup, style]}>
      {children}
    </View>
  );
});

/* ------------------------------- Typography ------------------------------- */

export interface TypographyProps extends Omit<TextProps, "style"> {
  variant?: TypographyVariant;
  /** Override the semantic level without changing the visual variant. */
  as?: TypographyElement;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
}
/** Variant picks scale + colour; heading variants announce as native headers. */
export const Typography = /*#__PURE__*/ forwardRef<Text, TypographyProps>(function Typography(
  { variant = "body", as, accessibilityRole, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  const metrics = typographyMetrics[variant];
  return (
    <Text
      {...props}
      ref={ref}
      accessibilityRole={accessibilityRole ?? typographyAccessibilityRole(variant, as)}
      style={[
        {
          color: typographyColor(variant, tokens),
          fontSize: metrics.fontSize,
          lineHeight: metrics.lineHeight,
          fontWeight: metrics.fontWeight,
        },
        variant === "code"
          ? {
              fontFamily: "monospace",
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderWidth: 1,
              borderRadius: 6,
              overflow: "hidden",
              paddingHorizontal: 6,
              paddingVertical: 2,
              alignSelf: "flex-start",
            }
          : undefined,
        style,
      ]}
    >
      {children}
    </Text>
  );
});

const styles = /*#__PURE__*/ StyleSheet.create({
  aspectRatio: { position: "relative", width: "100%", overflow: "hidden" },
  breadcrumbList: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 },
  breadcrumbItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  breadcrumbTarget: {
    minHeight: breadcrumbMetrics.minHeight,
    justifyContent: "center",
    paddingVertical: breadcrumbMetrics.paddingVertical,
    paddingHorizontal: breadcrumbMetrics.paddingHorizontal,
  },
  breadcrumbSeparator: { fontSize: breadcrumbMetrics.fontSize, paddingHorizontal: 2 },
  breadcrumbEllipsis: { minWidth: 28, alignItems: "center" },
  buttonGroup: { alignSelf: "flex-start", alignItems: "stretch" },
  buttonGroupSeparator: { width: 1, alignSelf: "stretch" },
  buttonGroupSeparatorVertical: { height: 1, alignSelf: "stretch" },
  kbd: {
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderBottomWidth: 2,
    borderRadius: 6,
  },
  kbdGroup: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
});
