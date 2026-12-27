import { createContext, forwardRef, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Switch as NativeSwitch, Text, TextInput, View } from "react-native";
import type { StyleProp, TextInputProps, TextProps, TextStyle, ViewProps, ViewStyle } from "react-native";
import type { CheckboxSize, RadioGroupOrientation, SwitchSize, TextareaSize } from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import {
  checkColors, checkboxAccessibilityState, checkboxMetrics, inputAccessibilityHint,
  inputBorderColor, radioColors, switchColors, switchMetrics, textareaMetrics,
} from "./logic.js";

export interface LabelProps extends TextProps {
  required?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}
/**
 * Visible label text. React Native has no label element, so the control it
 * describes still needs its own accessibilityLabel.
 */
export const Label = /*#__PURE__*/ forwardRef<Text, LabelProps>(function Label(
  { required, disabled, style, children, ...props }, ref,
) {
  const { tokens } = useWrapcraftTheme();
  return (
    <Text
      {...props}
      ref={ref}
      style={[styles.label, { color: tokens.text, opacity: disabled ? 0.55 : 1 }, style as StyleProp<TextStyle>]}
    >
      {children}
      {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
    </Text>
  );
});

export interface TextareaProps extends Omit<TextInputProps, "style" | "multiline"> {
  /** Visible label. Required for accessibility unless accessibilityLabel is passed instead. */
  label?: string;
  description?: string;
  error?: string;
  size?: TextareaSize;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}
export const Textarea = /*#__PURE__*/ forwardRef<TextInput, TextareaProps>(function Textarea(
  { label, description, error, size = "md", rows = 4, required, disabled, readOnly, accessibilityLabel, accessibilityHint, style, inputStyle, onFocus, onBlur, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [focused, setFocused] = useState(false);
  const metrics = textareaMetrics[size];
  return (
    <View style={[styles.field, style]}>
      {label ? (
        <Text style={[styles.label, { color: tokens.text }]}>
          {label}
          {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
        </Text>
      ) : null}
      {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
      <TextInput
        {...props}
        ref={ref}
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
        editable={!disabled && !readOnly}
        placeholderTextColor={tokens.muted}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          styles.textarea,
          {
            minHeight: metrics.lineHeight * rows + metrics.paddingVertical * 2,
            paddingVertical: metrics.paddingVertical,
            paddingHorizontal: metrics.paddingHorizontal,
            fontSize: metrics.fontSize,
            lineHeight: metrics.lineHeight,
            color: tokens.text,
            backgroundColor: readOnly ? tokens.surface : tokens.surfaceRaised,
            borderColor: inputBorderColor(tokens, { focused, error, disabled }),
            borderWidth: focused || error ? 2 : 1,
            opacity: disabled ? 0.55 : 1,
          },
          inputStyle,
        ]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" role="alert" style={[styles.error, { color: tokens.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

export interface CheckboxProps extends Omit<ViewProps, "style"> {
  /** Visible label naming what is selected. Required unless accessibilityLabel is passed. */
  label?: string;
  description?: string;
  error?: string;
  size?: CheckboxSize;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  style?: StyleProp<ViewStyle>;
}
/** Pressable with accessibilityRole="checkbox"; whole row is a ≥44dp target. */
export const Checkbox = /*#__PURE__*/ forwardRef<View, CheckboxProps>(function Checkbox(
  { label, description, error, size = "md", checked, defaultChecked, indeterminate, disabled, required, onCheckedChange, accessibilityLabel, accessibilityHint, style, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(Boolean(defaultChecked));
  const isChecked = checked ?? internal;
  const colors = checkColors(isChecked || Boolean(indeterminate), tokens);
  const metrics = checkboxMetrics[size];
  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
  };
  return (
    <View style={style}>
      <Pressable
        {...props}
        ref={ref as never}
        onPress={toggle}
        disabled={disabled}
        hitSlop={4}
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
        accessibilityState={checkboxAccessibilityState(isChecked, indeterminate, disabled)}
        aria-required={required || undefined}
        style={[styles.checkRow, { opacity: disabled ? 0.55 : 1 }]}
      >
        <View
          style={[
            styles.checkbox,
            {
              width: metrics.box,
              height: metrics.box,
              backgroundColor: colors.backgroundColor,
              borderColor: error ? tokens.danger : colors.borderColor,
            },
          ]}
        >
          {indeterminate ? (
            <Text style={{ color: colors.color, fontSize: metrics.fontSize, fontWeight: "700", lineHeight: metrics.box - 4 }}>–</Text>
          ) : isChecked ? (
            <Text style={{ color: colors.color, fontSize: metrics.fontSize, fontWeight: "700", lineHeight: metrics.box - 4 }}>✓</Text>
          ) : null}
        </View>
        {label || description ? (
          <View style={styles.checkText}>
            {label ? (
              <Text style={[styles.checkLabel, { color: tokens.text }]}>
                {label}
                {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
              </Text>
            ) : null}
            {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
          </View>
        ) : null}
      </Pressable>
      {error ? (
        <Text accessibilityLiveRegion="polite" role="alert" style={[styles.error, { color: tokens.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
});

export interface SwitchProps extends Omit<ViewProps, "style"> {
  /** Visible label naming the setting. Required unless accessibilityLabel is passed. */
  label?: string;
  description?: string;
  size?: SwitchSize;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  style?: StyleProp<ViewStyle>;
}
/** Native Switch (platform role/state/motion) with token track/thumb colours. */
export const Switch = /*#__PURE__*/ forwardRef<View, SwitchProps>(function Switch(
  { label, description, size = "md", checked, defaultChecked, disabled, onCheckedChange, accessibilityLabel, accessibilityHint, style, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(Boolean(defaultChecked));
  const isChecked = checked ?? internal;
  const colors = switchColors(tokens);
  const onValueChange = (next: boolean) => {
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
  };
  return (
    <View
      {...props}
      ref={ref}
      style={[styles.checkRow, { opacity: disabled ? 0.55 : 1 }, style]}
    >
      <NativeSwitch
        value={isChecked}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.trackFalse, true: colors.trackTrue }}
        thumbColor={colors.thumb}
        ios_backgroundColor={colors.iosBackground}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, undefined)}
        style={{ transform: [{ scale: switchMetrics[size].scale }] }}
      />
      {label || description ? (
        <View style={styles.checkText}>
          {label ? (
            <Text
              onPress={disabled ? undefined : () => onValueChange(!isChecked)}
              style={[styles.checkLabel, { color: tokens.text }]}
            >
              {label}
            </Text>
          ) : null}
          {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
        </View>
      ) : null}
    </View>
  );
});

interface RadioGroupContextValue {
  value?: string;
  disabled?: boolean;
  required?: boolean;
  onSelect: (value: string) => void;
}
const RadioGroupContext = /*#__PURE__*/ createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<ViewProps, "style"> {
  /** Group label, shown above the options and used as the radiogroup label. */
  label: string;
  description?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: RadioGroupOrientation;
  disabled?: boolean;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function RadioGroup({
  label, description, error, value, defaultValue, onValueChange,
  orientation = "vertical", disabled, required, accessibilityLabel, style, children, ...props
}: RadioGroupProps) {
  const { tokens } = useWrapcraftTheme();
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const onSelect = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <RadioGroupContext.Provider value={{ value: selected, disabled, required, onSelect }}>
      <View
        {...props}
        accessible={false}
        accessibilityRole="radiogroup"
        accessibilityLabel={accessibilityLabel ?? label}
        aria-required={required || undefined}
        style={[styles.field, { opacity: disabled ? 0.55 : 1 }, style]}
      >
        <Text style={[styles.label, { color: tokens.text }]}>
          {label}
          {required ? <Text style={{ color: tokens.danger }}>{" *"}</Text> : null}
        </Text>
        {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
        <View style={orientation === "horizontal" ? styles.radioOptionsHorizontal : undefined}>{children}</View>
        {error ? (
          <Text accessibilityLiveRegion="polite" role="alert" style={[styles.error, { color: tokens.danger }]}>
            {error}
          </Text>
        ) : null}
      </View>
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps extends Omit<ViewProps, "style"> {
  value: string;
  /** Visible option label. Required unless accessibilityLabel is passed. */
  label?: string;
  description?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const RadioGroupItem = /*#__PURE__*/ forwardRef<View, RadioGroupItemProps>(function RadioGroupItem(
  { value, label, description, disabled, accessibilityLabel, accessibilityHint, style, children, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const group = useContext(RadioGroupContext);
  const checked = group?.value === value;
  const itemDisabled = disabled ?? group?.disabled;
  const colors = radioColors(checked, tokens);
  const optionLabel = label ?? (typeof children === "string" ? children : undefined);
  return (
    <Pressable
      {...props}
      ref={ref as never}
      onPress={() => { if (!itemDisabled) group?.onSelect(value); }}
      disabled={itemDisabled}
      hitSlop={4}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? optionLabel}
      accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, undefined)}
      accessibilityState={{ checked, disabled: Boolean(itemDisabled), selected: checked }}
      aria-required={group?.required || undefined}
      style={[styles.checkRow, { opacity: itemDisabled ? 0.55 : 1 }, style]}
    >
      <View style={[styles.radio, { borderColor: colors.borderColor, backgroundColor: tokens.surfaceRaised }]}>
        {checked ? <View style={[styles.radioDot, { backgroundColor: colors.dotColor }]} /> : null}
      </View>
      {optionLabel || description ? (
        <View style={styles.checkText}>
          {optionLabel ? <Text style={[styles.checkLabel, { color: tokens.text }]}>{optionLabel}</Text> : null}
          {description ? <Text style={[styles.description, { color: tokens.muted }]}>{description}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = /*#__PURE__*/ StyleSheet.create({
  field: { gap: 6 },
  label: { fontWeight: "600", fontSize: 15 },
  description: { fontSize: 14 },
  error: { fontSize: 14, fontWeight: "600" },
  textarea: { borderRadius: 10, width: "100%" },
  checkRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, minHeight: 44, paddingVertical: 8 },
  checkText: { flex: 1, gap: 2, paddingTop: 1 },
  checkLabel: { fontWeight: "600", fontSize: 15, lineHeight: 20 },
  checkbox: { borderWidth: 2, borderRadius: 6, alignItems: "center", justifyContent: "center", marginTop: 1 },
  radio: { width: 22, height: 22, borderWidth: 2, borderRadius: 11, alignItems: "center", justifyContent: "center", marginTop: 1 },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
  radioOptionsHorizontal: { flexDirection: "row", flexWrap: "wrap", columnGap: 24 },
});
