import { forwardRef } from "react";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextProps, ViewProps, ViewStyle } from "react-native";
import type { CardVariant } from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import { cardColors } from "./logic.js";

export interface CardProps extends ViewProps {
  variant?: CardVariant;
  children?: ReactNode;
}

/** Never a press target: put a real Button/Pressable inside for navigation. */
export const Card = /*#__PURE__*/ forwardRef<View, CardProps>(function Card({ variant = "elevated", style, children, ...props }, ref) {
  const { tokens } = useWrapcraftTheme();
  const colors = cardColors(variant, tokens);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        styles.card,
        { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor },
        variant === "elevated" ? styles.elevated : null,
        style as StyleProp<ViewStyle>,
      ]}
    >
      {children}
    </View>
  );
});

export const CardHeader = /*#__PURE__*/ forwardRef<View, ViewProps>(function CardHeader({ style, ...props }, ref) {
  return <View {...props} ref={ref} style={[styles.header, style]} />;
});
export const CardContent = /*#__PURE__*/ forwardRef<View, ViewProps>(function CardContent({ style, ...props }, ref) {
  return <View {...props} ref={ref} style={[styles.content, style]} />;
});
export const CardFooter = /*#__PURE__*/ forwardRef<View, ViewProps>(function CardFooter({ style, ...props }, ref) {
  return <View {...props} ref={ref} style={[styles.footer, style]} />;
});

export const CardTitle = /*#__PURE__*/ forwardRef<Text, TextProps>(function CardTitle({ style, ...props }, ref) {
  const { tokens } = useWrapcraftTheme();
  return <Text {...props} ref={ref} accessibilityRole="header" style={[styles.title, { color: tokens.text }, style]} />;
});

export const CardDescription = /*#__PURE__*/ forwardRef<Text, TextProps>(function CardDescription({ style, ...props }, ref) {
  const { tokens } = useWrapcraftTheme();
  return <Text {...props} ref={ref} style={[styles.description, { color: tokens.muted }, style]} />;
});

const styles = /*#__PURE__*/ StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16 },
  elevated: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 3,
  },
  header: { gap: 6, paddingHorizontal: 20, paddingTop: 20 },
  title: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  description: { fontSize: 15, lineHeight: 21 },
  content: { paddingHorizontal: 20, paddingVertical: 16 },
  footer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
});
