import { forwardRef, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, ActivityIndicator, Animated, Image, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import { avatarInitials, progressPercent, skeletonRegionRemainingMs, SKELETON_MIN_DISPLAY_MS } from "@steadyblocks/core";
import type {
  AvatarSize, BadgeVariant, SeparatorOrientation, SkeletonRegionPhase, SkeletonVariant, SpinnerSize,
} from "@steadyblocks/core";
import { useReduceMotion, useSteadyblocksTheme } from "./theme.js";
import {
  avatarMetrics, badgeColors, progressAccessibilityValue, skeletonPulseMs, skeletonRadius, spinnerMetrics,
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
  const pulseMs = skeletonPulseMs(comfort, reduceMotion);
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

export interface SkeletonRegionProps extends ViewProps {
  /** True while content loads; the fallback shows for at least `minDisplayMs`. */
  loading: boolean;
  /** Status text announced once while loading; name the task. */
  label?: string;
  /** Minimum skeleton display time in ms (anti-flash floor); 0 disables. */
  minDisplayMs?: number;
  /** Reserved geometry: keeps the region at least this tall across the swap. */
  minHeight?: number;
  /** Skeleton placeholder(s) matching the content geometry; nothing pressable. */
  fallback?: ReactNode;
  children?: ReactNode;
}
/**
 * Loading handoff region (RN parity with web): busy state + one polite
 * announcement while loading, then an opacity-only crossfade driven by the
 * comfort motion axis; instant when motion is none or OS reduce-motion is on.
 * Children unmount while loading.
 */
export const SkeletonRegion = forwardRef<View, SkeletonRegionProps>(function SkeletonRegion(
  { loading, label = "Loading", minDisplayMs = SKELETON_MIN_DISPLAY_MS, minHeight, fallback, children, style, ...props }, ref,
) {
  const { comfort } = useSteadyblocksTheme();
  const [phase, setPhase] = useState<SkeletonRegionPhase>(loading ? "loading" : "ready");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const shownAt = useRef(loading ? Date.now() : 0);
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const fallbackOpacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (loading) {
      shownAt.current = Date.now();
      contentOpacity.setValue(1);
      fallbackOpacity.setValue(1);
      setPhase("loading");
      return;
    }
    if (phaseRef.current !== "loading") return;
    let cancelled = false;
    let animation: Animated.CompositeAnimation | undefined;
    const wait = skeletonRegionRemainingMs(shownAt.current, Date.now(), minDisplayMs);
    const timer = setTimeout(() => {
      void AccessibilityInfo.isReduceMotionEnabled().then((osReduce) => {
        if (cancelled) return;
        const fadeMs = osReduce ? 0 : comfort.motionDuration;
        if (fadeMs <= 0) { setPhase("ready"); return; }
        contentOpacity.setValue(0);
        setPhase("handoff");
        animation = Animated.parallel([
          Animated.timing(contentOpacity, { toValue: 1, duration: fadeMs, useNativeDriver: true }),
          Animated.timing(fallbackOpacity, { toValue: 0, duration: fadeMs, useNativeDriver: true }),
        ]);
        animation.start(({ finished }) => { if (finished && !cancelled) setPhase("ready"); });
      });
    }, wait);
    return () => { cancelled = true; clearTimeout(timer); animation?.stop(); };
  }, [loading, minDisplayMs, comfort.motionDuration, contentOpacity, fallbackOpacity]);
  return (
    <View
      {...props}
      ref={ref}
      accessibilityState={{ busy: phase === "loading" }}
      style={[{ minHeight }, style as StyleProp<ViewStyle>]}
    >
      <Text accessibilityLiveRegion="polite" style={styles.skeletonRegionStatus}>
        {phase === "loading" ? label : ""}
      </Text>
      {phase !== "loading" && (
        <Animated.View style={{ opacity: contentOpacity }}>{children}</Animated.View>
      )}
      {phase !== "ready" && (
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[phase === "handoff" ? StyleSheet.absoluteFillObject : undefined, { opacity: fallbackOpacity }]}
        >
          {fallback}
        </Animated.View>
      )}
    </View>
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
  skeletonRegionStatus: { position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" },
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

