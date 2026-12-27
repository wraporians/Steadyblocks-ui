import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  AccessibilityInfo, Modal, Pressable, ScrollView, StyleSheet, Text, View,
  findNodeHandle,
} from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import type { DialogSize } from "@steadyblocks/core";
import { useSteadyblocksTheme } from "./theme.js";
import {
  dialogAnimationType, dialogComfortMetrics, dialogMetrics, dialogPanelColors,
} from "./logic.js";

/**
 * Modal dialog on React Native, mirroring the web Dialog API
 * (open / onClose / title / description / footer / size / closeLabel).
 *
 * There is no DOM focus trap or Escape key on native: the panel renders in a
 * native Modal with accessibilityViewIsModal (VoiceOver/TalkBack stay inside
 * it), Android back (onRequestClose), the backdrop press, the labelled close
 * button and the iOS accessibility-escape gesture all call onClose, and
 * accessibility focus moves to the title when the dialog opens. The backdrop
 * is hidden from assistive tech so it does not duplicate the close button.
 * Focus return to the opener is the platform Modal's job — this controlled
 * API has no opener handle to restore to, unlike web.
 */
export interface DialogProps extends Omit<ViewProps, "style"> {
  /** Controlled: the app owns the open state, exactly as on web. */
  open: boolean;
  onClose: () => void;
  /** Required: header text and, when a string, the modal's accessible name. */
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Dialog({
  open, onClose, title, description, children, footer,
  size = "md", closeLabel = "Close dialog",
  accessibilityLabel, accessibilityHint, style, ...props
}: DialogProps) {
  const { tokens, comfort } = useSteadyblocksTheme();
  const [osReduceMotion, setOsReduceMotion] = useState(false);
  const [closeFocused, setCloseFocused] = useState(false);
  const titleRef = useRef<View>(null);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => { if (mounted) setOsReduceMotion(enabled); })
      .catch(() => { /* keep the comfort motion axis as the only signal */ });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged", setOsReduceMotion,
    );
    return () => { mounted = false; subscription.remove(); };
  }, []);

  if (!open) return null;

  const colors = dialogPanelColors(tokens);
  const metrics = dialogComfortMetrics(comfort);
  const label = accessibilityLabel ?? (typeof title === "string" ? title : undefined);
  const hint = accessibilityHint ?? (typeof description === "string" ? description : undefined);

  function focusTitle() {
    const node = titleRef.current ? findNodeHandle(titleRef.current) : null;
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }

  return (
    <Modal
      visible
      transparent
      animationType={dialogAnimationType(comfort.motion, osReduceMotion)}
      onRequestClose={onClose}
      onShow={focusTitle}
      accessibilityViewIsModal
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        />
        <View
          {...props}
          accessibilityLabel={label}
          accessibilityHint={hint}
          onAccessibilityEscape={onClose}
          style={[
            styles.panel,
            {
              maxWidth: dialogMetrics[size].maxWidth,
              padding: metrics.padding,
              gap: metrics.gap,
              backgroundColor: colors.backgroundColor,
              borderColor: colors.borderColor,
            },
            style,
          ]}
        >
          <View style={[styles.header, { gap: metrics.gap }]}>
            <View ref={titleRef} accessible style={styles.headerText}>
              {typeof title === "string" || typeof title === "number" ? (
                <Text
                  accessibilityRole="header"
                  style={{
                    color: colors.titleColor,
                    fontSize: metrics.titleFontSize,
                    lineHeight: metrics.titleLineHeight,
                    fontWeight: "700",
                  }}
                >
                  {title}
                </Text>
              ) : title}
              {description ? (
                typeof description === "string" || typeof description === "number" ? (
                  <Text
                    style={{
                      color: colors.descriptionColor,
                      fontSize: metrics.descriptionFontSize,
                      lineHeight: metrics.descriptionLineHeight,
                    }}
                  >
                    {description}
                  </Text>
                ) : description
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              onFocus={() => setCloseFocused(true)}
              onBlur={() => setCloseFocused(false)}
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              style={({ pressed }) => [
                styles.close,
                {
                  width: metrics.closeSize,
                  height: metrics.closeSize,
                  backgroundColor: pressed ? tokens.surface : "transparent",
                  borderColor: closeFocused ? tokens.focus : "transparent",
                },
              ]}
            >
              <Text
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ color: colors.titleColor, fontSize: 20, lineHeight: 24 }}
              >
                ×
              </Text>
            </Pressable>
          </View>
          {children ? (
            <ScrollView>
              {typeof children === "string" || typeof children === "number" ? (
                <Text
                  style={{
                    color: colors.titleColor,
                    fontSize: metrics.descriptionFontSize,
                    lineHeight: metrics.descriptionLineHeight,
                  }}
                >
                  {children}
                </Text>
              ) : children}
            </ScrollView>
          ) : null}
          {footer ? <View style={[styles.footer, { gap: metrics.gap }]}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  panel: {
    width: "100%",
    maxHeight: "85%",
    borderWidth: 1,
    borderRadius: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 32,
    elevation: 12,
  },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  headerText: { flex: 1, gap: 6 },
  close: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 10,
  },
  footer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end" },
});
