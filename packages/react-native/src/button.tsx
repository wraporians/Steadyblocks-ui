import { forwardRef } from "react";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps, StyleProp, TextStyle, View, ViewStyle } from "react-native";
import type { ButtonSize, ButtonVariant } from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import { buttonAccessibilityState, buttonColors, buttonMetrics } from "./logic.js";

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button = /*#__PURE__*/ forwardRef<View, ButtonProps>(function Button(
  { children, variant = "primary", size = "md", loading = false, disabled, accessibilityLabel, style, textStyle, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const colors = buttonColors(variant, tokens);
  const metrics = buttonMetrics[size];
  const label = accessibilityLabel ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref}
      disabled={disabled || loading}
      hitSlop={metrics.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={buttonAccessibilityState(disabled ?? undefined, loading)}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: metrics.minHeight,
          paddingVertical: metrics.paddingVertical,
          paddingHorizontal: metrics.paddingHorizontal,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          opacity: disabled || loading ? 0.55 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={colors.color} size="small" /> : null}
      {typeof children === "string" || typeof children === "number" ? (
        <Text style={[styles.label, { color: colors.color, fontSize: metrics.fontSize }, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
});

const styles = /*#__PURE__*/ StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  label: { fontWeight: "600" },
});
