import { forwardRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from "react-native";
import type { InputSize } from "@wrapcraft/core";
import { useWrapcraftTheme } from "./theme.js";
import { inputAccessibilityHint, inputBorderColor, inputMetrics } from "./logic.js";

export interface InputProps extends Omit<TextInputProps, "style"> {
  /** Visible label. Required for accessibility unless accessibilityLabel is passed instead. */
  label?: string;
  description?: string;
  error?: string;
  size?: InputSize;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

export const Input = /*#__PURE__*/ forwardRef<TextInput, InputProps>(function Input(
  { label, description, error, size = "md", required, disabled, readOnly, accessibilityLabel, accessibilityHint, style, inputStyle, onFocus, onBlur, ...props },
  ref,
) {
  const { tokens } = useWrapcraftTheme();
  const [focused, setFocused] = useState(false);
  const metrics = inputMetrics[size];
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
        editable={!disabled && !readOnly}
        placeholderTextColor={tokens.muted}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? inputAccessibilityHint(description, error)}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          styles.input,
          {
            minHeight: metrics.minHeight,
            paddingVertical: metrics.paddingVertical,
            paddingHorizontal: metrics.paddingHorizontal,
            fontSize: metrics.fontSize,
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

const styles = /*#__PURE__*/ StyleSheet.create({
  field: { gap: 6 },
  label: { fontWeight: "600", fontSize: 15 },
  description: { fontSize: 14 },
  input: { borderRadius: 10, width: "100%" },
  error: { fontSize: 14, fontWeight: "600" },
});
