import type { ButtonSize, ButtonVariant, CardVariant, InputSize } from "@steadyblocks/core";
import type { ComfortTokens, Motion, NativeTokens } from "@steadyblocks/tokens";

/**
 * Pure style/accessibility logic for the React Native adapter.
 * No react-native imports here, so this layer is unit-testable in plain Node;
 * the components only map these values onto Pressable/TextInput/View.
 */

export interface ButtonColors { backgroundColor: string; borderColor: string; color: string; }
export function buttonColors(variant: ButtonVariant, t: NativeTokens): ButtonColors {
  switch (variant) {
    case "secondary": return { backgroundColor: t.surfaceRaised, borderColor: t.borderStrong, color: t.text };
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

/**
 * Comfort-scaled control metrics (density/text-size axes). Visual height
 * follows the density token; hitSlop keeps the touch target at >=44dp even
 * in compact density, per the React Native contract.
 */
export function comfortControlMetrics(
  size: ButtonSize | InputSize,
  comfort: ComfortTokens,
): { minHeight: number; paddingVertical: number; paddingHorizontal: number; fontSize: number; hitSlop: number } {
  const offset = size === "sm" ? -8 : size === "lg" ? 8 : 0;
  const minHeight = comfort.controlHeight + offset;
  return {
    minHeight,
    paddingVertical: Math.round((size === "sm" ? 6 : size === "lg" ? 12 : 10) * comfort.densityScale),
    paddingHorizontal: comfort.controlPaddingInline + (size === "sm" ? -4 : size === "lg" ? 6 : 0),
    fontSize: Math.round((size === "sm" ? 14 : size === "lg" ? 17 : 16) * comfort.fontScale),
    hitSlop: Math.max(0, Math.ceil((44 - minHeight) / 2)),
  };
}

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
  return t.borderStrong;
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

import type { AvatarSize, BadgeVariant, SkeletonVariant, SpinnerSize } from "@steadyblocks/core";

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

import type { CheckboxSize, SwitchSize, TextareaSize } from "@steadyblocks/core";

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

import type { AlertVariant, ToggleSize, ToggleVariant } from "@steadyblocks/core";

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

import type { ButtonGroupOrientation, KbdSize, TypographyElement, TypographyVariant } from "@steadyblocks/core";
import { typographyElement } from "@steadyblocks/core";

/** RN aspectRatio style value (width/height number), sanitised like core. */
export function nativeAspectRatio(ratio?: number): number {
  return typeof ratio === "number" && Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9;
}

/** Breadcrumb link/page metrics: every crumb is a >=44dp target. */
export const breadcrumbMetrics = { minHeight: 44, paddingVertical: 10, paddingHorizontal: 4, fontSize: 15 } as const;

/** RN accessibilityState for the current breadcrumb page. */
export function breadcrumbPageAccessibilityState(): { selected: boolean } {
  return { selected: true };
}

/** ButtonGroup container direction; children keep their own >=44dp targets. */
export function buttonGroupDirection(orientation: ButtonGroupOrientation = "horizontal"): "row" | "column" {
  return orientation === "vertical" ? "column" : "row";
}

/**
 * Attached-corner radii for a ButtonGroup child: only the outer corners of
 * the first/last child stay rounded, inner corners square off.
 */
export function buttonGroupChildRadius(
  orientation: ButtonGroupOrientation,
  position: "first" | "middle" | "last" | "only",
  radius = 10,
): { borderTopLeftRadius: number; borderTopRightRadius: number; borderBottomLeftRadius: number; borderBottomRightRadius: number } {
  const r = radius;
  if (position === "only") return { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: r, borderBottomRightRadius: r };
  if (position === "middle") return { borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 };
  if (orientation === "vertical") {
    return position === "first"
      ? { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      : { borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: r, borderBottomRightRadius: r };
  }
  return position === "first"
    ? { borderTopLeftRadius: r, borderTopRightRadius: 0, borderBottomLeftRadius: r, borderBottomRightRadius: 0 }
    : { borderTopLeftRadius: 0, borderTopRightRadius: r, borderBottomLeftRadius: 0, borderBottomRightRadius: r };
}

export const kbdMetrics: Record<KbdSize, { fontSize: number; paddingVertical: number; paddingHorizontal: number }> = {
  sm: { fontSize: 12, paddingVertical: 3, paddingHorizontal: 6 },
  md: { fontSize: 13, paddingVertical: 4, paddingHorizontal: 7 },
  lg: { fontSize: 15, paddingVertical: 6, paddingHorizontal: 9 },
};

/** Typography scale on native: size/leading/weight per variant (comfort leading). */
export const typographyMetrics: Record<TypographyVariant, { fontSize: number; lineHeight: number; fontWeight: "400" | "600" | "700" }> = {
  h1: { fontSize: 32, lineHeight: 38, fontWeight: "700" },
  h2: { fontSize: 26, lineHeight: 32, fontWeight: "700" },
  h3: { fontSize: 21, lineHeight: 28, fontWeight: "600" },
  h4: { fontSize: 18, lineHeight: 25, fontWeight: "600" },
  lead: { fontSize: 18, lineHeight: 29, fontWeight: "400" },
  body: { fontSize: 16, lineHeight: 26, fontWeight: "400" },
  small: { fontSize: 14, lineHeight: 22, fontWeight: "400" },
  muted: { fontSize: 15, lineHeight: 24, fontWeight: "400" },
  code: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
};

/** Heading variants (or an explicit heading `as`) announce as native headers. */
export function typographyAccessibilityRole(
  variant: TypographyVariant = "body",
  as?: TypographyElement,
): "header" | undefined {
  return ["h1", "h2", "h3", "h4"].includes(typographyElement(variant, as)) ? "header" : undefined;
}

/** Text colour token key per typography variant. */
export function typographyColor(variant: TypographyVariant, t: NativeTokens): string {
  return variant === "muted" || variant === "lead" ? t.muted : t.text;
}

import type { OverlaySide } from "@steadyblocks/core";

/** Overlay triggers and close buttons are always >=44dp targets. */
export const overlayMetrics = {
  triggerMinHeight: 44,
  triggerPaddingVertical: 10,
  triggerPaddingHorizontal: 16,
  closeSize: 44,
  panelMaxWidth: 384,
  panelPadding: 16,
  panelRadius: 12,
} as const;

/** Drawer handle is a visual affordance only — never a drag/press target. */
export const drawerHandleMetrics = { width: 44, height: 5, radius: 999 } as const;

/**
 * Modal container alignment per side: the panel anchors to that edge and
 * stretches along it (left/right full height, top/bottom full width).
 */
export function overlayPanelAlignment(side: OverlaySide): {
  justifyContent: "flex-start" | "flex-end" | "center";
  alignItems: "flex-start" | "flex-end" | "stretch";
  alignSelf: "flex-start" | "flex-end" | "stretch" | "center";
} {
  switch (side) {
    case "left": return { justifyContent: "center", alignItems: "flex-start", alignSelf: "stretch" };
    case "right": return { justifyContent: "center", alignItems: "flex-end", alignSelf: "stretch" };
    case "top": return { justifyContent: "flex-start", alignItems: "stretch", alignSelf: "stretch" };
    default: return { justifyContent: "flex-end", alignItems: "stretch", alignSelf: "stretch" };
  }
}

/** Corner radii for an edge-anchored sheet/drawer panel (inner edge rounded). */
export function overlayPanelRadius(side: OverlaySide, radius = 16): {
  borderTopLeftRadius: number; borderTopRightRadius: number;
  borderBottomLeftRadius: number; borderBottomRightRadius: number;
} {
  switch (side) {
    case "left": return { borderTopLeftRadius: 0, borderTopRightRadius: radius, borderBottomLeftRadius: 0, borderBottomRightRadius: radius };
    case "right": return { borderTopLeftRadius: radius, borderTopRightRadius: 0, borderBottomLeftRadius: radius, borderBottomRightRadius: 0 };
    case "top": return { borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: radius, borderBottomRightRadius: radius };
    default: return { borderTopLeftRadius: radius, borderTopRightRadius: radius, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 };
  }
}

/** RN accessibilityState for overlay triggers: expanded mirrors open. */
export function overlayAccessibilityState(open?: boolean, disabled?: boolean): { expanded: boolean; disabled: boolean } {
  return { expanded: Boolean(open), disabled: Boolean(disabled) };
}

/** Tooltip hint text for the trigger: the hint itself, never essential info. */
export function tooltipAccessibilityHint(hint?: string): string | undefined {
  const text = hint?.trim();
  return text ? text : undefined;
}

import type { InputGroupSize, NativeSelectSize, SliderSize } from "@steadyblocks/core";
import { clampSliderValue, sliderRange, sliderStepValue, sliderValueText } from "@steadyblocks/core";

/** Advanced form metrics: every pressable/adjustable target is >=44dp. */
export const formAdvancedMetrics = {
  addonMinHeight: 44,
  otpSegmentWidth: 44,
  otpSegmentHeight: 52,
  selectTriggerMinHeight: 44,
  selectOptionMinHeight: 44,
  sliderMinHeight: 44,
  sliderThumbSize: 24,
  sliderTrackHeight: 8,
} as const;

export const inputGroupMetrics: Record<InputGroupSize, { minHeight: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { minHeight: 36, paddingHorizontal: 10, fontSize: 14 },
  md: { minHeight: 44, paddingHorizontal: 12, fontSize: 16 },
  lg: { minHeight: 52, paddingHorizontal: 16, fontSize: 17 },
};

export const nativeSelectMetrics: Record<NativeSelectSize, { minHeight: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { minHeight: 36, paddingHorizontal: 10, fontSize: 14 },
  md: { minHeight: 44, paddingHorizontal: 12, fontSize: 16 },
  lg: { minHeight: 52, paddingHorizontal: 16, fontSize: 17 },
};

export const sliderMetrics: Record<SliderSize, { minHeight: number; thumbSize: number }> = {
  sm: { minHeight: 36, thumbSize: 20 },
  md: { minHeight: 44, thumbSize: 24 },
  lg: { minHeight: 52, thumbSize: 28 },
};

/** RN accessibilityValue for Slider (adjustable), with formatted text. */
export function sliderAccessibilityValue(
  value: number | undefined,
  min?: number,
  max?: number,
  step?: number,
  unit?: string,
  valueText?: string | ((value: number) => string),
): { min: number; max: number; now: number; text: string } {
  const range = sliderRange(min, max, step);
  const now = clampSliderValue(value, range.min, range.max, range.step);
  const text = typeof valueText === "function"
    ? valueText(now)
    : valueText ?? sliderValueText(now, unit, range.min, range.max, range.step);
  return { min: range.min, max: range.max, now, text };
}

/** VoiceOver/TalkBack adjustable actions; disabled sliders expose none. */
export function sliderAccessibilityActions(disabled?: boolean): Array<{ name: "increment" | "decrement"; label: string }> {
  if (disabled) return [];
  return [
    { name: "increment", label: "Increase" },
    { name: "decrement", label: "Decrease" },
  ];
}

/** Value after an adjustable action, snapped/clamped like the core helper. */
export function sliderActionValue(
  value: number | undefined,
  actionName: string,
  min?: number,
  max?: number,
  step?: number,
): number | undefined {
  if (actionName === "increment") return sliderStepValue(value, 1, min, max, step);
  if (actionName === "decrement") return sliderStepValue(value, -1, min, max, step);
  return undefined;
}

/** Value from a tap position along the track (ratio 0..1), snapped/clamped. */
export function sliderValueFromRatio(
  ratio: number,
  min?: number,
  max?: number,
  step?: number,
): number {
  const range = sliderRange(min, max, step);
  const clampedRatio = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  return clampSliderValue(
    range.min + clampedRatio * (range.max - range.min),
    range.min, range.max, range.step,
  );
}

/** RN accessibilityState for a NativeSelect option row (radio semantics). */
export function nativeSelectOptionAccessibilityState(
  selected?: boolean,
  disabled?: boolean,
): { checked: boolean; selected: boolean; disabled: boolean } {
  return { checked: Boolean(selected), selected: Boolean(selected), disabled: Boolean(disabled) };
}

/** RN accessibilityState for the NativeSelect trigger (combobox). */
export function nativeSelectTriggerAccessibilityState(
  expanded?: boolean,
  disabled?: boolean,
): { expanded: boolean; disabled: boolean } {
  return { expanded: Boolean(expanded), disabled: Boolean(disabled) };
}

import type {
  DropdownMenuItemVariant, PaginationSize, ScrollAreaOrientation, SelectSize, TableSize,
} from "@steadyblocks/core";

/** Data/navigation metrics: every pressable target is >=44dp (sm via hitSlop). */
export const dataMetrics = {
  menuTriggerMinHeight: 44,
  menuItemMinHeight: 44,
  selectOptionMinHeight: 44,
  paginationMinHeight: 44,
  panelMaxWidth: 384,
  panelRadius: 12,
} as const;

export const selectMetrics: Record<SelectSize, { minHeight: number; paddingHorizontal: number; fontSize: number; hitSlop: number }> = {
  sm: { minHeight: 36, paddingHorizontal: 10, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, paddingHorizontal: 12, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, paddingHorizontal: 16, fontSize: 17, hitSlop: 0 },
};

export const paginationMetrics: Record<PaginationSize, { minHeight: number; minWidth: number; fontSize: number; hitSlop: number }> = {
  sm: { minHeight: 36, minWidth: 36, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, minWidth: 44, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, minWidth: 52, fontSize: 17, hitSlop: 0 },
};

export const tableMetrics: Record<TableSize, { paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { paddingVertical: 7, paddingHorizontal: 10, fontSize: 14 },
  md: { paddingVertical: 12, paddingHorizontal: 16, fontSize: 16 },
  lg: { paddingVertical: 16, paddingHorizontal: 20, fontSize: 17 },
};

/** RN accessibilityState for menu/select triggers: expanded mirrors open. */
export function dataTriggerAccessibilityState(
  open?: boolean, disabled?: boolean,
): { expanded: boolean; disabled: boolean } {
  return { expanded: Boolean(open), disabled: Boolean(disabled) };
}

/** RN accessibilityState for a Select option row (radio semantics). */
export function selectOptionAccessibilityState(
  selected?: boolean, disabled?: boolean,
): { checked: boolean; selected: boolean; disabled: boolean } {
  return { checked: Boolean(selected), selected: Boolean(selected), disabled: Boolean(disabled) };
}

/** Menu item text colour: destructive is danger plus explicit label wording. */
export function dropdownMenuItemColor(
  variant: DropdownMenuItemVariant, t: NativeTokens,
): string {
  return variant === "destructive" ? t.danger : t.text;
}

/** Pagination link colours: current page is accent-filled, never colour alone. */
export function paginationLinkColors(
  current: boolean, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  return current
    ? { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent }
    : { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
}

/** RN accessibilityState for pagination controls. */
export function paginationAccessibilityState(
  current?: boolean, disabled?: boolean,
): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(current), disabled: Boolean(disabled) };
}

/** ScrollView direction props for a ScrollArea orientation. */
export function scrollAreaDirection(orientation: ScrollAreaOrientation = "vertical"): {
  horizontal: boolean; showsHorizontalScrollIndicator: boolean; showsVerticalScrollIndicator: boolean;
} {
  return {
    horizontal: orientation === "horizontal",
    showsHorizontalScrollIndicator: orientation === "horizontal" || orientation === "both",
    showsVerticalScrollIndicator: orientation === "vertical" || orientation === "both",
  };
}

import type {
  AlertDialogVariant, ContextMenuItemVariant, MenubarItemVariant, MenubarSize,
  ToggleGroupSize, ToggleGroupVariant,
} from "@steadyblocks/core";

/** Navigation primitive touch targets: every pressable row/trigger is >=44dp. */
export const navigationMetrics = {
  triggerMinHeight: 44,
  menuItemMinHeight: 44,
  linkMinHeight: 44,
  panelMaxWidth: 384,
  panelRadius: 12,
} as const;

export const menubarMetrics: Record<MenubarSize, { minHeight: number; paddingHorizontal: number; fontSize: number; hitSlop: number }> = {
  sm: { minHeight: 36, paddingHorizontal: 10, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, paddingHorizontal: 12, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, paddingHorizontal: 16, fontSize: 17, hitSlop: 0 },
};

export const toggleGroupMetrics: Record<ToggleGroupSize, { minHeight: number; paddingHorizontal: number; fontSize: number; hitSlop: number }> = {
  sm: { minHeight: 36, paddingHorizontal: 12, fontSize: 14, hitSlop: 4 },
  md: { minHeight: 44, paddingHorizontal: 16, fontSize: 16, hitSlop: 0 },
  lg: { minHeight: 52, paddingHorizontal: 22, fontSize: 17, hitSlop: 0 },
};

/** AlertDialog confirm colours: destructive is danger fill plus explicit wording. */
export function alertDialogActionColors(
  variant: AlertDialogVariant, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  return variant === "destructive"
    ? { backgroundColor: t.danger, borderColor: t.danger, color: t.onDanger }
    : { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent };
}

/** ContextMenu/Menubar item text colour: destructive never colour alone. */
export function navigationMenuItemColor(
  variant: ContextMenuItemVariant | MenubarItemVariant, t: NativeTokens,
): string {
  return variant === "destructive" ? t.danger : t.text;
}

/** ToggleGroup item colours: pressed is accent-filled (selected state carries it). */
export function toggleGroupItemColors(
  variant: ToggleGroupVariant, pressed: boolean, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  if (pressed) return { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent };
  if (variant === "outline") {
    return { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
  }
  return { backgroundColor: "transparent", borderColor: "transparent", color: t.text };
}

/** RN accessibilityState for ToggleGroup items: pressed maps to selected. */
export function toggleGroupAccessibilityState(
  pressed?: boolean, disabled?: boolean,
): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(pressed), disabled: Boolean(disabled) };
}

/** RN accessibilityState for menubar/navigation disclosure triggers. */
export function navigationTriggerAccessibilityState(
  open?: boolean, disabled?: boolean,
): { expanded: boolean; disabled: boolean } {
  return { expanded: Boolean(open), disabled: Boolean(disabled) };
}

import type {
  AttachmentStatus, BubbleAlignment, BubblePosition, BubbleVariant,
  MessageStatus, TraceStepStatus,
} from "@steadyblocks/core";

/** Agent/chat touch targets: remove, scroll-to-latest and trace toggles >=44dp. */
export const agentChatMetrics = {
  removeMinHeight: 44,
  removeMinWidth: 44,
  latestMinHeight: 44,
  traceToggleMinHeight: 44,
  bubbleRadius: 16,
  bubbleGroupedRadius: 4,
  bubbleTailRadius: 6,
} as const;

/** Bubble colours: user is accent-filled, system/tool sit on the surface. */
export function bubbleColors(
  variant: BubbleVariant, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  switch (variant) {
    case "user": return { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent };
    case "system": return { backgroundColor: t.surface, borderColor: t.border, color: t.muted };
    case "tool": return { backgroundColor: t.surface, borderColor: t.border, color: t.text };
    default: return { backgroundColor: t.surfaceRaised, borderColor: t.border, color: t.text };
  }
}

/** Corner radii for grouped bubbles: the side facing the neighbour tightens. */
export function bubbleRadii(
  align: BubbleAlignment, position: BubblePosition = "single",
): { borderTopLeftRadius: number; borderTopRightRadius: number;
  borderBottomLeftRadius: number; borderBottomRightRadius: number } {
  const r = agentChatMetrics.bubbleRadius;
  const g = agentChatMetrics.bubbleGroupedRadius;
  const tail = agentChatMetrics.bubbleTailRadius;
  if (align === "end") {
    return {
      borderTopLeftRadius: r,
      borderTopRightRadius: position === "middle" || position === "last" ? g : r,
      borderBottomLeftRadius: r,
      borderBottomRightRadius: position === "first" || position === "middle" ? g : tail,
    };
  }
  return {
    borderTopLeftRadius: position === "middle" || position === "last" ? g : r,
    borderTopRightRadius: r,
    borderBottomLeftRadius: position === "first" || position === "middle" ? g : tail,
    borderBottomRightRadius: r,
  };
}

/** Attachment border/meta colours: error is danger text plus wording. */
export function attachmentColors(
  status: AttachmentStatus, t: NativeTokens,
): { borderColor: string; metaColor: string } {
  return status === "error"
    ? { borderColor: t.danger, metaColor: t.danger }
    : { borderColor: t.border, metaColor: t.muted };
}

/** Message status text colour; the words carry the meaning. */
export function messageStatusColor(status: MessageStatus, t: NativeTokens): string {
  if (status === "failed") return t.danger;
  if (status === "read") return t.accent;
  return t.muted;
}

/** Trace marker colours per step status; status words carry the meaning. */
export function traceMarkerColors(
  status: TraceStepStatus, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  switch (status) {
    case "succeeded":
      return { backgroundColor: t.success, borderColor: t.success, color: t.onSuccess };
    case "failed":
      return { backgroundColor: t.danger, borderColor: t.danger, color: t.onDanger };
    case "running":
      return { backgroundColor: t.surface, borderColor: t.accent, color: t.accent };
    default:
      return { backgroundColor: t.surface, borderColor: t.border, color: t.muted };
  }
}

/** RN accessibilityState for trace expand toggles. */
export function traceToggleAccessibilityState(
  expanded?: boolean,
): { expanded: boolean } {
  return { expanded: Boolean(expanded) };
}

/** True when RN scroll metrics are within threshold of the latest message. */
export function messageScrollerAtBottom(
  metrics: { contentOffsetY: number; layoutHeight: number; contentHeight: number },
  threshold = 48,
): boolean {
  return metrics.contentHeight - metrics.contentOffsetY - metrics.layoutHeight <= threshold;
}

import { directionSide } from "@steadyblocks/core";
import type {
  DirectionValue, ItemSize, ItemVariant, MarkerVariant, ToastPosition,
  ToastVariant,
} from "@steadyblocks/core";

/** Feedback touch targets: item rows, empty/toast actions and dismiss >=44dp. */
export const feedbackMetrics = {
  itemMinHeight: 44,
  actionMinHeight: 44,
  dismissMinHeight: 44,
  dismissMinWidth: 44,
  toastRadius: 12,
  emptyIconSize: 48,
} as const;

export const itemMetrics: Record<ItemSize, { minHeight: number; paddingVertical: number; paddingHorizontal: number; hitSlop: number }> = {
  sm: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12, hitSlop: 2 },
  md: { minHeight: 52, paddingVertical: 12, paddingHorizontal: 16, hitSlop: 0 },
  lg: { minHeight: 64, paddingVertical: 16, paddingHorizontal: 20, hitSlop: 0 },
};

/** Item surface colours; selected is accent border plus the Selected text cue. */
export function itemColors(
  variant: ItemVariant, selected: boolean | undefined, t: NativeTokens,
): { backgroundColor: string; borderColor: string } {
  const backgroundColor = variant === "outline"
    ? t.surfaceRaised : variant === "muted" ? t.surface : "transparent";
  return { backgroundColor, borderColor: selected ? t.accent : t.border };
}

/** RN accessibilityState for interactive items. */
export function itemAccessibilityState(
  selected?: boolean, disabled?: boolean,
): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(selected), disabled: Boolean(disabled) };
}

/** Marker text colour; the label words carry the meaning. */
export function markerColor(variant: MarkerVariant, t: NativeTokens): string {
  switch (variant) {
    case "info": return t.accent;
    case "success": return t.success;
    case "warning": return t.warning;
    case "danger": return t.danger;
    default: return t.muted;
  }
}

/** Toast accent/icon colours per variant; title text carries the meaning. */
export function toastColors(
  variant: ToastVariant, t: NativeTokens,
): { accentColor: string; iconBackgroundColor: string; iconColor: string } {
  switch (variant) {
    case "success":
      return { accentColor: t.success, iconBackgroundColor: t.success, iconColor: t.onSuccess };
    case "warning":
      return { accentColor: t.warning, iconBackgroundColor: t.warning, iconColor: t.onWarning };
    case "danger":
      return { accentColor: t.danger, iconBackgroundColor: t.danger, iconColor: t.onDanger };
    default:
      return { accentColor: t.accent, iconBackgroundColor: t.accent, iconColor: t.onAccent };
  }
}

/** Yoga direction for a DirectionProvider subtree. */
export function directionStyle(dir: DirectionValue): { direction: DirectionValue } {
  return { direction: dir };
}

/**
 * Absolute anchoring for a toast viewport: logical start/end resolve to a
 * physical side through the current direction, so rtl flips the stack.
 */
export function toastViewportAnchor(
  position: ToastPosition, dir: DirectionValue = "ltr",
): { top?: number; bottom?: number; left?: number; right?: number } {
  const vertical = position.startsWith("top") ? { top: 16 } : { bottom: 16 };
  const side = directionSide(dir, position.endsWith("start") ? "start" : "end");
  return side === "left" ? { ...vertical, left: 16 } : { ...vertical, right: 16 };
}

/** Advanced-input touch targets: days, dots, options, handles >=44dp. */
export const advancedInputMetrics = {
  dayMinHeight: 44,
  dayMinWidth: 44,
  controlMinHeight: 44,
  optionMinHeight: 44,
  handleMinWidth: 44,
  handleMinHeight: 44,
  radius: 12,
} as const;

/** RN accessibilityState for calendar days / carousel dots / combobox options. */
export function advancedInputAccessibilityState(
  selected?: boolean, disabled?: boolean,
): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(selected), disabled: Boolean(disabled) };
}

/** Day colours; selected is accent fill plus the Selected state, today a ring. */
export function calendarDayColors(
  state: { selected?: boolean; today?: boolean; outsideMonth?: boolean },
  t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  if (state.selected) {
    return { backgroundColor: t.accent, borderColor: t.accent, color: t.onAccent };
  }
  return {
    backgroundColor: "transparent",
    borderColor: state.today ? t.accent : "transparent",
    color: state.outsideMonth ? t.muted : t.text,
  };
}

/** Final-component touch targets: copy/sort/page/option/nav Pressables >=44dp. */
export const finalComponentMetrics = {
  controlMinHeight: 44,
  controlMinWidth: 44,
  optionMinHeight: 44,
  itemMinHeight: 44,
  barHeight: 16,
  radius: 12,
} as const;

/** RN accessibilityState for selectable rows/options and the current sidebar item. */
export function finalComponentAccessibilityState(
  selected?: boolean, disabled?: boolean,
): { selected: boolean; disabled: boolean } {
  return { selected: Boolean(selected), disabled: Boolean(disabled) };
}

/** RN accessibilityState for checkbox-role rows/options. */
export function finalComponentCheckedState(
  checked?: boolean, disabled?: boolean,
): { checked: boolean; disabled: boolean } {
  return { checked: Boolean(checked), disabled: Boolean(disabled) };
}

/** Chart bar / progress colours; values are always also text, never colour-only. */
export function chartBarColors(t: NativeTokens): {
  trackColor: string; barColor: string; borderColor: string;
} {
  return { trackColor: t.surface, barColor: t.accent, borderColor: t.border };
}

/** Sidebar item colours; current is accent border plus the Current text cue. */
export function sidebarItemColors(
  current: boolean | undefined, t: NativeTokens,
): { backgroundColor: string; borderColor: string; color: string } {
  return current
    ? { backgroundColor: t.surfaceRaised, borderColor: t.accent, color: t.text }
    : { backgroundColor: "transparent", borderColor: "transparent", color: t.text };
}

import type { DialogSize } from "@steadyblocks/core";

/**
 * Dialog panel widths mirror the web max-widths (24/32/44rem); on a phone the
 * panel is full-width inside the backdrop padding, so size only bites on
 * tablets / landscape. Close target is always >=44dp.
 */
export const dialogMetrics: Record<DialogSize, { maxWidth: number }> = {
  sm: { maxWidth: 384 },
  md: { maxWidth: 512 },
  lg: { maxWidth: 704 },
};

/** Dialog colours from native tokens: raised surface, token border/text/muted. */
export function dialogPanelColors(t: NativeTokens): {
  backgroundColor: string; borderColor: string; titleColor: string; descriptionColor: string;
} {
  return {
    backgroundColor: t.surfaceRaised,
    borderColor: t.border,
    titleColor: t.text,
    descriptionColor: t.muted,
  };
}

/**
 * Comfort axes applied to Dialog: density drives padding/gap (compact still
 * keeps the 44dp close target — compact is a desktop density), text-size
 * scales the title/description type.
 */
export function dialogComfortMetrics(comfort: ComfortTokens): {
  padding: number; gap: number; closeSize: number;
  titleFontSize: number; titleLineHeight: number;
  descriptionFontSize: number; descriptionLineHeight: number;
} {
  return {
    padding: comfort.gap + 8,
    gap: comfort.gap,
    closeSize: Math.max(44, comfort.controlHeight),
    titleFontSize: Math.round(20 * comfort.fontScale),
    titleLineHeight: Math.round(26 * comfort.fontScale),
    descriptionFontSize: Math.round(15 * comfort.fontScale),
    descriptionLineHeight: Math.round(22 * comfort.fontScale),
  };
}

/** Fade only when the comfort motion axis and the OS both allow motion. */
export function dialogAnimationType(
  motion: Motion, osReduceMotion?: boolean,
): "fade" | "none" {
  return motion === "full" && !osReduceMotion ? "fade" : "none";
}

/** Skeleton pulse period; 0 (static) under reduced/none or OS reduce-motion. */
export function skeletonPulseMs(comfort: ComfortTokens, osReduceMotion?: boolean): number {
  return comfort.motion === "full" && !osReduceMotion
    ? Math.max(comfort.motionDurationSlow, 1) * 2.5 : 0;
}

export interface ReduceMotionSource {
  isReduceMotionEnabled(): Promise<boolean>;
  addEventListener(
    event: "reduceMotionChanged",
    listener: (value: boolean) => void,
  ): { remove(): void };
}

/** Subscribe to OS reduce-motion: initial value + live changes, cleanup-safe. */
export function subscribeReduceMotion(
  source: ReduceMotionSource,
  onChange: (value: boolean) => void,
): () => void {
  let live = true;
  source.isReduceMotionEnabled()
    .then((value) => { if (live) onChange(value); })
    .catch(() => {});
  const sub = source.addEventListener("reduceMotionChanged", onChange);
  return () => { live = false; sub.remove(); };
}

/** Layout for one icon stroke segment as a rotated View (no SVG dependency). */
export function iconSegmentLayout(
  segment: readonly [number, number, number, number],
  sizePx: number,
  viewBox: readonly [number, number, number, number] = [0, 0, 24, 24],
  strokeWidth = 2,
): { left: number; top: number; width: number; height: number; rotateDeg: number } {
  const [x1, y1, x2, y2] = segment;
  const scaleX = sizePx / viewBox[2];
  const scaleY = sizePx / viewBox[3];
  const dx = (x2 - x1) * scaleX;
  const dy = (y2 - y1) * scaleY;
  const length = Math.max(Math.hypot(dx, dy), strokeWidth * scaleX);
  const height = Math.max(1, strokeWidth * scaleX);
  const midX = ((x1 + x2) / 2 - viewBox[0]) * scaleX;
  const midY = ((y1 + y2) / 2 - viewBox[1]) * scaleY;
  return {
    left: Math.round((midX - length / 2) * 100) / 100,
    top: Math.round((midY - height / 2) * 100) / 100,
    width: Math.round(length * 100) / 100,
    height: Math.round(height * 100) / 100,
    rotateDeg: Math.round(((Math.atan2(dy, dx) * 180) / Math.PI) * 100) / 100,
  };
}
