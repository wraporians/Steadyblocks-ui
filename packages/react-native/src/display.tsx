import { forwardRef, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import { avatarInitials, progressPercent } from "@steadyblocks/core";
import type {
  AvatarSize, BadgeVariant, SeparatorOrientation, SkeletonVariant, SpinnerSize,
} from "@steadyblocks/core";
import { useReduceMotion, useSteadyblocksTheme } from "./theme.js";
import {
  avatarMetrics, badgeColors, progressAccessibilityValue, skeletonRadius, spinnerMetrics,
} from "./logic.js";

export interface BadgeProps extends ViewProps {
  variant?: BadgeVariant;
  children?: ReactNode;
}
/** Plain text status label — never a press target; meaning must be in the text. */
export const Badge = forwardRef<View, BadgeProps>(function Badge(
  { variant = "default", style, children, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const colors = badgeColors(variant, tokens);
  return (
    <View
      {...props}
      ref={ref}
      style={[styles.badge, { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor }, style as StyleProp<ViewStyle>]}
    >
      <Text style={[styles.badgeText, { color: colors.color }]}>{children}</Text>
    </View>
  );
});

export interface AvatarProps extends ViewProps {
  src?: string;
  /** Person's name: accessibility label + initials fallback. */
  name?: string;
  size?: AvatarSize;
}
export const Avatar = forwardRef<View, AvatarProps>(function Avatar(
  { src, name, size = "md", style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const [failed, setFailed] = useState(false);
  const m = avatarMetrics[size];
  const showImage = Boolean(src) && !failed;
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={[
        styles.avatar,
        { width: m.size, height: m.size, borderRadius: m.size / 2, backgroundColor: tokens.accent },
        style as StyleProp<ViewStyle>,
      ]}
    >
      <Text style={{ color: tokens.onAccent, fontSize: m.fontSize, fontWeight: "700" }}>{avatarInitials(name)}</Text>
      {showImage ? (
        <Image
          source={{ uri: src }}
          onError={() => setFailed(true)}
          style={[StyleSheet.absoluteFill, { borderRadius: m.size / 2 }]}
        />
      ) : null}
    </View>
  );
});

export interface SeparatorProps extends ViewProps {
  orientation?: SeparatorOrientation;
  /** Default true: hidden from VoiceOver/TalkBack. */
  decorative?: boolean;
}
export const Separator = forwardRef<View, SeparatorProps>(function Separator(
  { orientation = "horizontal", decorative = true, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  return (
    <View
      {...props}
      ref={ref}
      accessible={!decorative}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? "no-hide-descendants" : "auto"}
      style={[
        orientation === "horizontal" ? styles.separatorH : styles.separatorV,
        { backgroundColor: tokens.border },
        style as StyleProp<ViewStyle>,
      ]}
    />
  );
});

export interface SkeletonProps extends ViewProps {
  variant?: SkeletonVariant;
  width?: number;
  height?: number;
}
/** Decorative loading placeholder; announce loading on the region, not here. */
export const Skeleton = forwardRef<View, SkeletonProps>(function Skeleton(
  { variant = "rectangular", width, height, style, ...props }, ref,
) {
  const { tokens, comfort } = useSteadyblocksTheme();
  const reduceMotion = useReduceMotion();
  const opacity = useRef(new Animated.Value(1)).current;
  // Pulse period follows the motion axis; reduced/none or OS reduce-motion
  // renders a static placeholder (web skeleton removes pulse the same way).
  const pulseMs = comfort.motion === "full" && !reduceMotion
    ? Math.max(comfort.motionDurationSlow, 1) * 2.5 : 0;
  useEffect(() => {
    if (!pulseMs) { opacity.setValue(1); return; }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: pulseMs, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: pulseMs, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, pulseMs]);
  const h = height ?? (variant === "circular" ? width ?? 40 : variant === "text" ? 14 : 16);
  return (
    <Animated.View
      {...props}
      ref={ref as never}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width: width ?? (variant === "circular" ? h : "100%"),
          height: h,
          borderRadius: skeletonRadius(variant, width, h),
          backgroundColor: tokens.border,
          opacity,
        },
        style as StyleProp<ViewStyle>,
      ]}
    />
  );
});

export interface SpinnerProps extends ViewProps {
  size?: SpinnerSize;
  /** Accessible status label; name the actual task. */
  label?: string;
}
export const Spinner = forwardRef<View, SpinnerProps>(function Spinner(
  { size = "md", label = "Loading", style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={style as StyleProp<ViewStyle>}
    >
      <ActivityIndicator size={spinnerMetrics[size]} color={tokens.accent} />
    </View>
  );
});

export interface ProgressProps extends ViewProps {
  /** Omit for indeterminate. */
  value?: number | null;
  max?: number;
  /** Required accessible name, e.g. "Upload progress". */
  label: string;
}
export const Progress = forwardRef<View, ProgressProps>(function Progress(
  { value, max = 100, label, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const percent = progressPercent(value, max);
  const indeterminate = percent === null;
  return (
    <View
      {...props}
      ref={ref}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={progressAccessibilityValue(value, max)}
      style={[styles.progress, { backgroundColor: tokens.border }, style as StyleProp<ViewStyle>]}
    >
      <View
        style={[
          styles.progressBar,
          { backgroundColor: tokens.accent, width: indeterminate ? "40%" : `${percent}%` },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 13, fontWeight: "600", lineHeight: 20 },
  avatar: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  separatorH: { height: 1, width: "100%" },
  separatorV: { width: 1, alignSelf: "stretch", minHeight: 16 },
  progress: { height: 10, width: "100%", borderRadius: 999, overflow: "hidden" },
  progressBar: { height: "100%", borderRadius: 999 },
});

