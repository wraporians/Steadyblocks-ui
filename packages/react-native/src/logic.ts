import type { ButtonSize, ButtonVariant, CardVariant, InputSize } from "@wrapcraft/core";
import type { NativeTokens } from "@wrapcraft/tokens";

/**
 * Pure style/accessibility logic for the React Native adapter.
 * No react-native imports here, so this layer is unit-testable in plain Node;
 * the components only map these values onto Pressable/TextInput/View.
 */

export interface ButtonColors { backgroundColor: string; borderColor: string; color: string; }
export function buttonColors(variant: ButtonVariant, t: NativeTokens): ButtonColors {
  switch (variant) {
    case "secondary": return { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
    case "ghost": return { backgroundColor: "transparent", borderColor: "transparent", color: t.accent };
    case "danger": return { backgroundColor: t.danger, borderColor: "transparent", color: t.onDanger };
    default: return { backgroundColor: t.accent, borderColor: "transparent", color: t.onAccent };
  }
}

export const buttonMetrics: Record<ButtonSize, { minHeight: number; paddingVertical: number; paddingHorizontal: number; fontSize: number; hitSlop: number }> = {
  // sm is 36dp visually (dense toolbars); hitSlop lifts the touch target to 44dp.
  sm: { minHeight: 36, paddingVertical: 6, paddingHorizontal: 12, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 16, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, paddingVertical: 12, paddingHorizontal: 22, fontSize: 17, hitSlop: 0 },
};

export function buttonAccessibilityState(disabled?: boolean, loading?: boolean): { disabled: boolean; busy: boolean } {
  return { disabled: Boolean(disabled || loading), busy: Boolean(loading) };
}

export const inputMetrics: Record<InputSize, { minHeight: number; paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { minHeight: 36, paddingVertical: 6, paddingHorizontal: 10, fontSize: 14 },
  md: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 12, fontSize: 16 },
  lg: { minHeight: 52, paddingVertical: 12, paddingHorizontal: 16, fontSize: 17 },
};

export function inputBorderColor(t: NativeTokens, state: { focused?: boolean; error?: unknown; disabled?: boolean }): string {
  if (state.error) return t.danger;
  if (state.focused) return t.focus;
  return t.border;
}

/** Screen-reader hint combining description and error; error is never colour-only. */
export function inputAccessibilityHint(description?: string, error?: string): string | undefined {
  const parts = [description?.replace(/\.$/, ""), error ? `Error: ${error}` : undefined].filter(Boolean);
  return parts.length ? parts.join(". ") : undefined;
}

export interface CardColors { backgroundColor: string; borderColor: string; }
export function cardColors(variant: CardVariant, t: NativeTokens): CardColors {
  if (variant === "flat") return { backgroundColor: t.surface, borderColor: "transparent" };
  return { backgroundColor: t.surfaceRaised, borderColor: t.border };
}

import type { AvatarSize, BadgeVariant, SkeletonVariant, SpinnerSize } from "@wrapcraft/core";

export function badgeColors(variant: BadgeVariant, t: NativeTokens): { backgroundColor: string; borderColor: string; color: string } {
  switch (variant) {
    case "secondary": return { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
    case "outline": return { backgroundColor: "transparent", borderColor: t.border, color: t.text };
    case "danger": return { backgroundColor: t.danger, borderColor: "transparent", color: t.onDanger };
    case "success": return { backgroundColor: t.success, borderColor: "transparent", color: t.onSuccess };
    case "warning": return { backgroundColor: t.warning, borderColor: "transparent", color: t.onWarning };
    default: return { backgroundColor: t.accent, borderColor: "transparent", color: t.onAccent };
  }
}

export const avatarMetrics: Record<AvatarSize, { size: number; fontSize: number }> = {
  sm: { size: 32, fontSize: 12 },
  md: { size: 40, fontSize: 14 },
  lg: { size: 56, fontSize: 18 },
};

export const spinnerMetrics: Record<SpinnerSize, "small" | "large"> = {
  sm: "small",
  md: "small",
  lg: "large",
};

export function skeletonRadius(variant: SkeletonVariant, width?: number, height?: number): number {
  if (variant === "circular") return Math.max(width ?? 40, height ?? width ?? 40) / 2;
  return variant === "text" ? 4 : 8;
}

/** RN accessibilityValue for Progress; indeterminate omits `now`. */
export function progressAccessibilityValue(value: number | null | undefined, max = 100): { min: number; max: number; now?: number } {
  if (value === null || value === undefined || Number.isNaN(value)) return { min: 0, max };
  return { min: 0, max, now: Math.min(max, Math.max(0, value)) };
}

import type { CheckboxSize, SwitchSize, TextareaSize } from "@wrapcraft/core";

/** Box/track colours for Checkbox, Switch and Radio from native tokens. */
export function checkColors(checked: boolean, t: NativeTokens): { backgroundColor: string; borderColor: string; color: string } {
  return checked
    ? { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent }
    : { backgroundColor: t.surfaceRaised, borderColor: t.muted, color: t.onAccent };
}

export function radioColors(checked: boolean, t: NativeTokens): { borderColor: string; dotColor: string } {
  return { borderColor: checked ? t.accent : t.muted, dotColor: t.accent };
}

/** Native Switch colours from tokens (track false/true, thumb, iOS background). */
export function switchColors(t: NativeTokens): { trackFalse: string; trackTrue: string; thumb: string; iosBackground: string } {
  return { trackFalse: t.border, trackTrue: t.accent, thumb: t.surfaceRaised, iosBackground: t.border };
}

export const checkboxMetrics: Record<CheckboxSize, { box: number; fontSize: number }> = {
  sm: { box: 18, fontSize: 12 },
  md: { box: 22, fontSize: 14 },
  lg: { box: 26, fontSize: 16 },
};

export const switchMetrics: Record<SwitchSize, { scale: number }> = {
  // Native Switch has a fixed platform size; scale is the honest size knob.
  sm: { scale: 0.85 },
  md: { scale: 1 },
  lg: { scale: 1.15 },
};

export const textareaMetrics: Record<TextareaSize, { paddingVertical: number; paddingHorizontal: number; fontSize: number; lineHeight: number }> = {
  sm: { paddingVertical: 6, paddingHorizontal: 10, fontSize: 14, lineHeight: 20 },
  md: { paddingVertical: 10, paddingHorizontal: 12, fontSize: 16, lineHeight: 22 },
  lg: { paddingVertical: 12, paddingHorizontal: 16, fontSize: 17, lineHeight: 24 },
};

/** RN accessibilityState for Checkbox; indeterminate is "mixed", never a third value. */
export function checkboxAccessibilityState(checked?: boolean, indeterminate?: boolean, disabled?: boolean): { checked: boolean | "mixed"; disabled: boolean } {
  return { checked: indeterminate ? "mixed" : Boolean(checked), disabled: Boolean(disabled) };
}

import type { AlertVariant, ToggleSize, ToggleVariant } from "@wrapcraft/core";

/** Alert accent/icon colours per variant from native tokens. */
export function alertColors(variant: AlertVariant, t: NativeTokens): { borderColor: string; iconBackgroundColor: string; iconColor: string } {
  switch (variant) {
    case "success": return { borderColor: t.success, iconBackgroundColor: t.success, iconColor: t.onSuccess };
    case "warning": return { borderColor: t.warning, iconBackgroundColor: t.warning, iconColor: t.onWarning };
    case "danger": return { borderColor: t.danger, iconBackgroundColor: t.danger, iconColor: t.onDanger };
    default: return { borderColor: t.accent, iconBackgroundColor: t.accent, iconColor: t.onAccent };
  }
}

/** Live region politeness mirroring the web role: urgent variants assert. */
export function alertLiveRegion(variant: AlertVariant): "assertive" | "polite" {
  return variant === "warning" || variant === "danger" ? "assertive" : "polite";
}

export function toggleColors(variant: ToggleVariant, pressed: boolean, t: NativeTokens): { backgroundColor: string; borderColor: string; color: string } {
  if (pressed) return { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent };
  if (variant === "ghost") return { backgroundColor: "transparent", borderColor: "transparent", color: t.accent };
  if (variant === "outline") return { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
  return { backgroundColor: t.surfaceRaised, borderColor: "transparent", color: t.text };
}

export const toggleMetrics: Record<ToggleSize, { minHeight: number; paddingVertical: number; paddingHorizontal: number; fontSize: number; hitSlop: number }> = {
  sm: { minHeight: 36, paddingVertical: 6, paddingHorizontal: 12, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 16, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, paddingVertical: 12, paddingHorizontal: 22, fontSize: 17, hitSlop: 0 },
};

/** RN accessibilityState for Toggle: pressed maps to selected. */
export function toggleAccessibilityState(pressed?: boolean, disabled?: boolean): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(pressed), disabled: Boolean(disabled) };
}

/** RN accessibilityState for disclosure triggers (Accordion/Collapsible). */
export function expandedAccessibilityState(expanded?: boolean, disabled?: boolean): { expanded: boolean; disabled: boolean } {
  return { expanded: Boolean(expanded), disabled: Boolean(disabled) };
}

/** RN accessibilityState for TabsTrigger. */
export function tabAccessibilityState(selected?: boolean, disabled?: boolean): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(selected), disabled: Boolean(disabled) };
}
