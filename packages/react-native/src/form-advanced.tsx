import { Children, cloneElement, forwardRef, isValidElement, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type {
  AccessibilityActionEvent, GestureResponderEvent, StyleProp, TextInputProps,
  TextStyle, ViewProps, ViewStyle,
} from "react-native";
import {
  clampSliderValue, inputOTPActiveIndex, inputOTPComplete, inputOTPLength,
  inputOTPSegments, nativeSelectPlaceholderOption, sanitiseInputOTP, sliderPercent, sliderRange,
} from "@wrapcraft/core";
import type {
  FieldOrientation, InputGroupSize, NativeSelectOption, NativeSelectSize, SliderSize,
} from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  formAdvancedMetrics, inputAccessibilityHint, inputBorderColor, inputGroupMetrics,
  nativeSelectMetrics, nativeSelectOptionAccessibilityState,
  nativeSelectTriggerAccessibilityState, sliderAccessibilityActions,
  sliderAccessibilityValue, sliderActionValue, sliderMetrics, sliderValueFromRatio,
} from "./logic.js";

/**
 * Advanced form primitives on React Native. No DOM/CSS: label/description/
 * error are Text, hints feed accessibilityHint, and every pressable or
 * adjustable target is >=44dp (sm sizes keep the visual height and rely on
 * the row/hitSlop, like Button).
 */

interface ChromeProps {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

function useChrome() {
  const { tokens } = useWrapcraftTheme();
  return tokens;
}

function LabelText({ label, required }: { label?: string; required?: boolean }) {
  const tokens = useChrome();
  if (!label) return null;
  return (
    <Text style={[styles.label, { color: tokens.text }]}>
      {label}
      {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
    </Text>
  );
}
function DescriptionText({ description }: { description?: string }) {
  const tokens = useChrome();
  return description
    ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text>
    : null;
}
function ErrorText({ error }: { error?: string }) {
  const tokens = useChrome();
  return error ? (
    <Text accessibilityLiveRegion="polite" role="alert" style={[styles.error, { color: tokens.danger }]}>
      {error}
    </Text>
  ) : null;
}

export interface FieldControlProps {
  accessibilityLabel?: string;
  accessibilityHint?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
}

export interface FieldProps extends Omit<ViewProps, "style" | "children">, ChromeProps {
  orientation?: FieldOrientation;
  style?: StyleProp<ViewStyle>;
  /**
   * Exactly one control. Field clones it with accessibilityLabel (from
   * label), accessibilityHint (description/error), aria-invalid and
   * aria-required — or pass a render function receiving those props.
   */
  children?: ReactNode | ((controlProps: FieldControlProps) => ReactNode);
}

/** Label + description + error chrome around one control (RN has no label element). */
export function Field({
  label, description, error, required, disabled, orientation = "vertical",
  accessibilityLabel, accessibilityHint, style, children, ...props
}: FieldProps) {
  const hint = accessibilityHint ?? inputAccessibilityHint(description, error);
  const controlProps: FieldControlProps = {
    accessibilityLabel: accessibilityLabel ?? label,
    accessibilityHint: hint,
    "aria-invalid": error ? true : undefined,
    "aria-required": required || undefined,
  };
  let control: ReactNode;
  if (typeof children === "function") {
    control = children(controlProps);
  } else if (Children.count(children) === 1 && isValidElement(Children.only(children))) {
    const single = Children.only(children) as ReactElement<Record<string, unknown>>;
    control = cloneElement(single, {
      accessibilityLabel: single.props.accessibilityLabel ?? controlProps.accessibilityLabel,
      accessibilityHint: single.props.accessibilityHint ?? controlProps.accessibilityHint,
      "aria-invalid": single.props["aria-invalid"] ?? controlProps["aria-invalid"],
      "aria-required": single.props["aria-required"] ?? controlProps["aria-required"],
    });
  } else {
    control = children;
  }
  if (orientation === "horizontal") {
    return (
      <View {...props} style={[styles.fieldHorizontal, { opacity: disabled ? 0.55 : 1 }, style]}>
        <View style={styles.fieldHorizontalLabel}><LabelText label={label} required={required} /></View>
        <View style={styles.fieldHorizontalControl}>
          <DescriptionText description={description} />
          {control}
          <ErrorText error={error} />
        </View>
      </View>
    );
  }
  return (
    <View {...props} style={[styles.field, { opacity: disabled ? 0.55 : 1 }, style]}>
      <LabelText label={label} required={required} />
      <DescriptionText description={description} />
      {control}
      <ErrorText error={error} />
    </View>
  );
}

export interface InputGroupProps extends Omit<TextInputProps, "style">, ChromeProps {
  size?: InputGroupSize;
  prefix?: ReactNode;
  suffix?: ReactNode;
  prefixLabel?: string;
  suffixLabel?: string;
  groupLabel?: string;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  /** Custom input element instead of the built-in TextInput. */
  children?: ReactNode;
}

/** TextInput with start/end addons; decorative addons are hidden from assistive tech. */
export const InputGroup = /*#__PURE__*/ forwardRef<TextInput, InputGroupProps>(function InputGroup(
  {
    label, description, error, required, disabled, size = "md", prefix, suffix,
    prefixLabel, suffixLabel, groupLabel, accessibilityLabel, accessibilityHint,
    style, inputStyle, children, onFocus, onBlur, ...props
  },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [focused, setFocused] = useState(false);
  const metrics = inputGroupMetrics[size];
  const addonHint = [prefixLabel, suffixLabel].filter(Boolean).join(", ") || undefined;
  const hint = accessibilityHint
    ?? inputAccessibilityHint([description, addonHint].filter(Boolean).join(". ") || undefined, error);

  const addon = (content: ReactNode, position: "start" | "end", addonLabel?: string) =>
    content ? (
      <View
        accessibilityElementsHidden={!addonLabel}
        importantForAccessibility={addonLabel ? "auto" : "no-hide-descendants"}
        accessibilityLabel={addonLabel}
        style={[
          styles.addon,
          position === "start" ? styles.addonStart : styles.addonEnd,
          { backgroundColor: tokens.surface, borderColor: tokens.border, minHeight: metrics.minHeight },
        ]}
      >
        {typeof content === "string"
          ? <Text style={[styles.addonText, { color: tokens.muted }]}>{content}</Text>
          : content}
      </View>
    ) : null;

  let control: ReactNode;
  if (Children.count(children) === 1 && isValidElement(Children.only(children))) {
    const single = Children.only(children) as ReactElement<Record<string, unknown>>;
    control = cloneElement(single, {
      accessibilityLabel: single.props.accessibilityLabel ?? accessibilityLabel ?? label,
      accessibilityHint: single.props.accessibilityHint ?? hint,
      "aria-invalid": single.props["aria-invalid"] ?? (error ? true : undefined),
      "aria-required": single.props["aria-required"] ?? (required || undefined),
    });
  } else if (children) {
    control = children;
  } else {
    control = (
      <TextInput
        {...props}
        ref={ref}
        editable={!disabled}
        placeholderTextColor={tokens.muted}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={hint}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          styles.groupInput,
          {
            minHeight: metrics.minHeight,
            paddingHorizontal: metrics.paddingHorizontal,
            fontSize: metrics.fontSize,
            color: tokens.text,
          },
          inputStyle,
        ]}
      />
    );
  }

  return (
    <View style={[styles.field, style]}>
      <LabelText label={label} required={required} />
      <DescriptionText description={description} />
      <View
        accessible={false}
        accessibilityLabel={groupLabel ?? label}
        style={[
          styles.group,
          {
            backgroundColor: tokens.surfaceRaised,
            borderColor: inputBorderColor(tokens, { focused, error, disabled }),
            borderWidth: focused || error ? 2 : 1,
            opacity: disabled ? 0.55 : 1,
          },
        ]}
      >
        {addon(prefix, "start", prefixLabel)}
        <View style={styles.groupControl}>{control}</View>
        {addon(suffix, "end", suffixLabel)}
      </View>
      <ErrorText error={error} />
    </View>
  );
});

export interface InputOTPProps
  extends Omit<TextInputProps, "style" | "value" | "defaultValue" | "onChangeText" | "maxLength">,
    ChromeProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * One-time code as ONE TextInput (textContentType=oneTimeCode, number pad,
 * paste fills all) over accessibility-hidden segment boxes. Never traps.
 */
export const InputOTP = /*#__PURE__*/ forwardRef<TextInput, InputOTPProps>(function InputOTP(
  {
    label, description, error, required, disabled, length: lengthProp = 6,
    value, defaultValue, onValueChange, onComplete, accessibilityLabel,
    accessibilityHint, style, onFocus, onBlur, ...props
  },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const length = inputOTPLength(lengthProp);
  const [internal, setInternal] = useState(() => sanitiseInputOTP(defaultValue ?? "", length));
  const [focused, setFocused] = useState(false);
  const current = sanitiseInputOTP(value ?? internal, length);
  const commit = (raw: string) => {
    const next = sanitiseInputOTP(raw, length);
    const wasComplete = inputOTPComplete(current, length);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (inputOTPComplete(next, length) && !wasComplete) onComplete?.(next);
  };
  return (
    <View style={[styles.field, style]}>
      <LabelText label={label} required={required} />
      <DescriptionText description={description} />
      <View style={[styles.otp, { opacity: disabled ? 0.55 : 1 }]}>
        <View
          style={styles.otpSegments}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {inputOTPSegments(current, length).map((segment, index) => {
            const active = focused && index === inputOTPActiveIndex(current, length);
            return (
              <View
                key={index}
                style={[
                  styles.otpSegment,
                  {
                    backgroundColor: tokens.surfaceRaised,
                    borderColor: error ? tokens.danger : active ? tokens.focus : segment ? tokens.muted : tokens.border,
                    borderWidth: active || error ? 2 : 1,
                  },
                ]}
              >
                <Text style={[styles.otpSegmentText, { color: tokens.text }]}>{segment}</Text>
              </View>
            );
          })}
        </View>
        <TextInput
          {...props}
          ref={ref}
          value={current}
          maxLength={length}
          editable={!disabled}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          autoCapitalize="none"
          autoCorrect={false}
          caretHidden
          selectionColor="transparent"
          accessibilityLabel={accessibilityLabel ?? label ?? "Verification code"}
          accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          onChangeText={commit}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={styles.otpInput}
        />
      </View>
      <ErrorText error={error} />
    </View>
  );
});

export interface NativeSelectProps extends Omit<ViewProps, "style">, ChromeProps {
  size?: NativeSelectSize;
  options: NativeSelectOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * RN has no native <select>: a combobox trigger (>=44dp, expanded state)
 * opens a Modal option list with radio semantics. Backdrop/Android back close.
 */
export function NativeSelect({
  label, description, error, required, disabled, size = "md", options, placeholder,
  value, defaultValue, onValueChange, accessibilityLabel, accessibilityHint,
  style, ...props
}: NativeSelectProps) {
  const { tokens } = useWrapcraftTheme();
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue ?? (placeholder !== undefined ? "" : undefined));
  const current = value ?? internal;
  const selected = options.find((option) => option.value === current);
  const display = selected?.label ?? placeholder ?? "Select";
  const metrics = nativeSelectMetrics[size];
  const allOptions: NativeSelectOption[] = placeholder !== undefined
    ? [nativeSelectPlaceholderOption(placeholder, required), ...options]
    : options;
  const choose = (option: NativeSelectOption) => {
    if (option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onValueChange?.(option.value);
    setOpen(false);
  };
  return (
    <View {...props} style={[styles.field, style]}>
      <LabelText label={label} required={required} />
      <DescriptionText description={description} />
      <Pressable
        onPress={() => { if (!disabled) setOpen(true); }}
        disabled={disabled}
        hitSlop={size === "sm" ? 4 : 0}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
        accessibilityState={nativeSelectTriggerAccessibilityState(open, disabled)}
        accessibilityValue={{ text: display }}
        aria-expanded={open}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        style={[
          styles.selectTrigger,
          {
            minHeight: metrics.minHeight,
            paddingHorizontal: metrics.paddingHorizontal,
            backgroundColor: tokens.surfaceRaised,
            borderColor: error ? tokens.danger : tokens.border,
            borderWidth: error ? 2 : 1,
            opacity: disabled ? 0.55 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.selectText,
            { color: selected ? tokens.text : tokens.muted, fontSize: metrics.fontSize },
          ]}
        >
          {display}
        </Text>
        <Text aria-hidden style={[styles.selectChevron, { color: tokens.muted }]}>▾</Text>
      </Pressable>
      <ErrorText error={error} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel="Close options"
          onPress={() => setOpen(false)}
          style={styles.backdrop}
        >
          <Pressable
            accessible={false}
            accessibilityRole="radiogroup"
            accessibilityLabel={accessibilityLabel ?? label}
            onPress={() => {}}
            style={[styles.selectPanel, { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }]}
          >
            {label ? (
              <Text accessibilityRole="header" style={[styles.selectPanelTitle, { color: tokens.text }]}>
                {label}
              </Text>
            ) : null}
            <ScrollView>
              {allOptions.map((option) => {
                const isSelected = option.value === current;
                return (
                  <Pressable
                    key={option.value || "__placeholder"}
                    onPress={() => choose(option)}
                    disabled={option.disabled}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={nativeSelectOptionAccessibilityState(isSelected, option.disabled)}
                    style={[styles.selectOption, { opacity: option.disabled ? 0.55 : 1 }]}
                  >
                    <Text style={[styles.selectOptionText, { color: tokens.text, fontWeight: isSelected ? "700" : "400" }]}>
                      {option.label}
                    </Text>
                    {isSelected ? <Text aria-hidden style={{ color: tokens.accent, fontWeight: "700" }}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export interface SliderProps extends Omit<ViewProps, "style"> {
  label?: string;
  description?: string;
  error?: string;
  size?: SliderSize;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  unit?: string;
  valueText?: string | ((value: number) => string);
  showValue?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Adjustable slider: VoiceOver/TalkBack increment/decrement actions plus
 * tap-on-track. No native slider is bundled, so this is the honest mapping.
 */
export const Slider = /*#__PURE__*/ forwardRef<View, SliderProps>(function Slider(
  {
    label, description, error, size = "md", min, max, step, value, defaultValue,
    onValueChange, unit, valueText, showValue = true, disabled,
    accessibilityLabel, accessibilityHint, style, ...props
  },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const range = sliderRange(min, max, step);
  const [internal, setInternal] = useState(() =>
    clampSliderValue(defaultValue ?? range.min, range.min, range.max, range.step));
  const [trackWidth, setTrackWidth] = useState(0);
  const current = clampSliderValue(value ?? internal, range.min, range.max, range.step);
  const metrics = sliderMetrics[size];
  const a11yValue = sliderAccessibilityValue(current, range.min, range.max, range.step, unit, valueText);
  const percent = sliderPercent(current, range.min, range.max, range.step);
  const commit = (next: number) => {
    if (disabled) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <View style={[styles.field, style]}>
      {label || showValue ? (
        <View style={styles.sliderHeader}>
          <LabelText label={label} />
          {showValue ? (
            <Text aria-hidden style={[styles.sliderValue, { color: tokens.text }]}>{a11yValue.text}</Text>
          ) : null}
        </View>
      ) : null}
      <DescriptionText description={description} />
      <Pressable
        {...props}
        ref={ref as never}
        disabled={disabled}
        hitSlop={size === "sm" ? 4 : 0}
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
        accessibilityState={{ disabled: Boolean(disabled) }}
        accessibilityValue={a11yValue}
        accessibilityActions={sliderAccessibilityActions(disabled)}
        aria-invalid={error ? true : undefined}
        onAccessibilityAction={(event: AccessibilityActionEvent) => {
          const next = sliderActionValue(current, event.nativeEvent.actionName, range.min, range.max, range.step);
          if (next !== undefined) commit(next);
        }}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        onPress={(event: GestureResponderEvent) => {
          if (trackWidth > 0) {
            commit(sliderValueFromRatio(event.nativeEvent.locationX / trackWidth, range.min, range.max, range.step));
          }
        }}
        style={[styles.slider, { minHeight: Math.max(metrics.minHeight, formAdvancedMetrics.sliderMinHeight - (size === "sm" ? 8 : 0)), opacity: disabled ? 0.55 : 1 }]}
      >
        <View style={[styles.sliderTrack, { backgroundColor: tokens.border }]}>
          <View style={[styles.sliderFill, { backgroundColor: tokens.accent, width: `${percent}%` }]} />
        </View>
        <View
          aria-hidden
          style={[
            styles.sliderThumb,
            {
              width: metrics.thumbSize,
              height: metrics.thumbSize,
              borderRadius: metrics.thumbSize / 2,
              backgroundColor: tokens.surfaceRaised,
              borderColor: tokens.accent,
              left: `${percent}%`,
              marginLeft: -metrics.thumbSize / 2,
            },
          ]}
        />
      </Pressable>
      <ErrorText error={error} />
    </View>
  );
});

const styles = /*#__PURE__*/ StyleSheet.create({
  field: { gap: 6 },
  fieldHorizontal: { flexDirection: "row", gap: 16, alignItems: "flex-start" },
  fieldHorizontalLabel: { width: 120, paddingTop: 10 },
  fieldHorizontalControl: { flex: 1, gap: 6 },
  label: { fontWeight: "600", fontSize: 15 },
  description: { fontSize: 14 },
  error: { fontSize: 14, fontWeight: "600" },
  group: { flexDirection: "row", alignItems: "stretch", borderRadius: 10, overflow: "hidden" },
  groupControl: { flex: 1, minWidth: 0 },
  groupInput: { width: "100%" },
  addon: { alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  addonStart: { borderRightWidth: 1 },
  addonEnd: { borderLeftWidth: 1 },
  addonText: { fontWeight: "600", fontSize: 15 },
  otp: { position: "relative", alignSelf: "flex-start" },
  otpSegments: { flexDirection: "row", gap: 8 },
  otpSegment: {
    width: formAdvancedMetrics.otpSegmentWidth,
    height: formAdvancedMetrics.otpSegmentHeight,
    borderRadius: 10, alignItems: "center", justifyContent: "center",
  },
  otpSegmentText: { fontSize: 20, fontWeight: "600" },
  otpInput: {
    position: "absolute", top: 0, right: 0, bottom: 0, left: 0,
    color: "transparent", fontSize: 16,
  },
  selectTrigger: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: 12, borderRadius: 10, width: "100%",
  },
  selectText: { flex: 1 },
  selectChevron: { fontSize: 16, fontWeight: "700" },
  backdrop: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.48)",
    alignItems: "center", justifyContent: "center", padding: 16,
  },
  selectPanel: {
    width: "100%", maxWidth: 384, maxHeight: "80%",
    borderWidth: 1, borderRadius: 12, padding: 8,
  },
  selectPanelTitle: { fontSize: 17, fontWeight: "700", padding: 8 },
  selectOption: {
    minHeight: formAdvancedMetrics.selectOptionMinHeight,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8,
  },
  selectOptionText: { flex: 1, fontSize: 16 },
  sliderHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 16 },
  sliderValue: { fontWeight: "600", fontSize: 15 },
  slider: { justifyContent: "center", width: "100%" },
  sliderTrack: { height: formAdvancedMetrics.sliderTrackHeight, borderRadius: 999, overflow: "hidden" },
  sliderFill: { height: "100%", borderRadius: 999 },
  sliderThumb: { position: "absolute", borderWidth: 2 },
});
