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
