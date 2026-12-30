import { forwardRef, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type {
  NativeScrollEvent, NativeSyntheticEvent, StyleProp, TextStyle,
  ViewProps, ViewStyle,
} from "react-native";
import {
  attachmentMetaText, attachmentRemoveLabel, bubbleAlignForVariant,
  formatTraceDuration, messageAccessibleLabel, messageStatusLabel,
  messageScrollerShouldSmoothScroll, traceStepStatusLabel, traceSummary,
} from "@steadyblocks/core";
import type {
  AttachmentStatus, BubbleAlignment, BubblePosition, BubbleVariant,
  MessageKind, MessageStatus, TraceStepData,
} from "@steadyblocks/core";
import { useReduceMotion, useSteadyblocksTheme } from "./theme.js";
import {
  agentChatMetrics, attachmentColors, bubbleColors, bubbleRadii,
  messageScrollerAtBottom, messageStatusColor, traceMarkerColors,
  traceToggleAccessibilityState,
} from "./logic.js";

/**
 * Agent/chat primitives on React Native. No DOM/CSS: Attachment remove,
 * scroll-to-latest and Trace toggles are >=44dp Pressables, Bubble/Message
 * are Views with Text, MessageScroller is a ScrollView with a polite live
 * region, Trace steps are ordered Views with expanded state.
 */

function textNode(children: ReactNode, style: StyleProp<TextStyle>): ReactNode {
  return typeof children === "string" || typeof children === "number"
    ? <Text style={style}>{children}</Text> : children;
}

/* ------------------------------- Attachment ------------------------------- */

export interface AttachmentProps extends Omit<ViewProps, "style"> {
  name: string;
  sizeBytes?: number;
  mimeType?: string;
  status?: AttachmentStatus;
  progress?: number;
  /** Web parity; opening the file is the app's onPress job on native. */
  href?: string;
  onPress?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Attachment = forwardRef<View, AttachmentProps>(function Attachment(
  { name, sizeBytes, mimeType, status = "ready", progress, href: _href, onPress,
    onRemove, removeLabel, disabled, accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const colors = attachmentColors(status, tokens);
  const meta = attachmentMetaText({ mimeType, sizeBytes, status, progress });
  const body = (
    <>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.attachmentIcon,
          { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Text style={{ color: tokens.muted }}>▤</Text>
      </View>
      <View style={styles.attachmentBody}>
        <Text style={[styles.attachmentName,
          { color: onPress ? tokens.accent : tokens.text }]}>{name}</Text>
        <Text accessibilityLiveRegion={status === "error" ? "assertive" : undefined}
          style={[styles.attachmentMeta, { color: colors.metaColor },
            status === "error" ? styles.bold : null]}>{meta}</Text>
        {children}
      </View>
    </>
  );
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? `Attachment ${name}`}
      accessibilityState={{ busy: status === "uploading" }}
      style={[styles.attachment,
        { backgroundColor: tokens.surfaceRaised, borderColor: colors.borderColor,
          borderStyle: status === "uploading" ? "dashed" : "solid" }, style]}>
      {onPress ? (
        <Pressable onPress={onPress} accessibilityRole="link"
          accessibilityLabel={name} style={styles.attachmentMain}>{body}</Pressable>
      ) : (
        <View style={styles.attachmentMain}>{body}</View>
      )}
      {onRemove ? (
        <Pressable onPress={onRemove} disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={removeLabel ?? attachmentRemoveLabel(name)}
          accessibilityState={{ disabled: Boolean(disabled) }}
          style={styles.remove}>
          <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={{ color: tokens.muted, fontSize: 18 }}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

export interface AttachmentListProps extends Omit<ViewProps, "style"> {
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function AttachmentList({
  label = "Attachments", accessibilityLabel, style, children, ...props
}: AttachmentListProps) {
  return (
    <View {...props} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.attachmentList, style]}>{children}</View>
  );
}

/* --------------------------------- Bubble --------------------------------- */

export interface BubbleProps extends Omit<ViewProps, "style"> {
  variant?: BubbleVariant;
  align?: BubbleAlignment;
  position?: BubblePosition;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Bubble = forwardRef<View, BubbleProps>(function Bubble(
  { variant = "assistant", align, position = "single", label,
    accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const colors = bubbleColors(variant, tokens);
  const resolvedAlign = align ?? bubbleAlignForVariant(variant);
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.bubble, bubbleRadii(resolvedAlign, position),
        { backgroundColor: colors.backgroundColor, borderColor: colors.borderColor,
          borderStyle: variant === "system" ? "dashed" : "solid",
          alignSelf: resolvedAlign === "end" ? "flex-end" : "flex-start" }, style]}>
      {textNode(children, [styles.bubbleText, { color: colors.color }])}
    </View>
  );
});

/* --------------------------------- Message -------------------------------- */

export interface MessageProps extends Omit<ViewProps, "style"> {
  author: string;
  kind?: MessageKind;
  time?: string;
  /** Web parity (ISO string); native shows the time text. */
  dateTime?: string;
  status?: MessageStatus;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Message = forwardRef<View, MessageProps>(function Message(
  { author, kind = "assistant", time, dateTime: _dateTime, status,
    accessibilityLabel, style, children, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const busy = status === "sending" || status === "streaming";
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel
        ?? messageAccessibleLabel({ author, time, status })}
      accessibilityState={{ busy }}
      style={[styles.message,
        { alignItems: kind === "user" ? "flex-end" : "flex-start" }, style]}>
      <View style={styles.messageHeader}>
        <Text style={[styles.messageAuthor, { color: tokens.text }]}>{author}</Text>
        {time ? <Text style={[styles.messageMeta, { color: tokens.muted }]}>{time}</Text> : null}
        {status ? (
          <Text accessibilityLiveRegion={status === "failed" ? "assertive" : busy ? "polite" : undefined}
            style={[styles.messageMeta, styles.bold,
              { color: messageStatusColor(status, tokens) }]}>
            {messageStatusLabel(status)}
          </Text>
        ) : null}
      </View>
      <View style={[styles.messageContent,
        { alignItems: kind === "user" ? "flex-end" : "flex-start" }]}>{children}</View>
    </View>
  );
});

/* ----------------------------- MessageScroller ----------------------------- */

export interface MessageScrollerProps extends Omit<ViewProps, "style"> {
  label?: string;
  maxHeight?: number;
  autoScroll?: boolean;
  showScrollButton?: boolean;
  scrollButtonLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export function MessageScroller({
  label = "Conversation", maxHeight, autoScroll = true, showScrollButton = true,
  scrollButtonLabel = "Scroll to latest message",
  accessibilityLabel, style, children, ...props
}: MessageScrollerProps) {
  const { tokens, comfort } = useSteadyblocksTheme();
  const reduceMotion = useReduceMotion();
  const scrollRef = useRef<ScrollView | null>(null);
  const atBottomRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);
  const scrollToLatest = (animated = true) => {
    scrollRef.current?.scrollToEnd({ animated: messageScrollerShouldSmoothScroll(
      { smooth: animated, motion: comfort.motion, prefersReducedMotion: reduceMotion }) });
    atBottomRef.current = true;
    setAtBottom(true);
  };
  useEffect(() => {
    if (autoScroll && atBottomRef.current) scrollToLatest(false);
    // Follow appends/streaming only while the reader is at the bottom.
  }, [children, autoScroll]);
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    const bottom = messageScrollerAtBottom({
      contentOffsetY: contentOffset.y,
      layoutHeight: layoutMeasurement.height,
      contentHeight: contentSize.height,
    });
    atBottomRef.current = bottom;
    setAtBottom(bottom);
  };
  return (
    <View {...props}
      style={[styles.scroller,
        { backgroundColor: tokens.surface, borderColor: tokens.border, maxHeight }, style]}>
      <ScrollView ref={scrollRef} onScroll={onScroll} scrollEventThrottle={16}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityLiveRegion="polite"
        style={{ maxHeight }} contentContainerStyle={styles.scrollerContent}>
        {children}
      </ScrollView>
      {showScrollButton && !atBottom ? (
        <Pressable onPress={() => scrollToLatest()} accessibilityRole="button"
          accessibilityLabel={scrollButtonLabel}
          style={[styles.latest,
            { backgroundColor: tokens.accent, borderColor: tokens.accent }]}>
          <Text style={[styles.bold, { color: tokens.onAccent }]}>↓ Latest</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------------------------- Trace ---------------------------------- */

export interface TraceProps extends Omit<ViewProps, "style"> {
  label?: string;
  steps: TraceStepData[];
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (expandedIds: string[]) => void;
  style?: StyleProp<ViewStyle>;
}
export const Trace = forwardRef<View, TraceProps>(function Trace(
  { label = "Agent trace", steps, expandedIds, defaultExpandedIds,
    onExpandedChange, accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const [internal, setInternal] = useState<string[]>(defaultExpandedIds ?? []);
  const expanded = expandedIds ?? internal;
  const running = steps.some((step) => step.status === "running");
  const toggle = (stepId: string) => {
    const next = expanded.includes(stepId)
      ? expanded.filter((entry) => entry !== stepId)
      : [...expanded, stepId];
    if (expandedIds === undefined) setInternal(next);
    onExpandedChange?.(next);
  };
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ busy: running }}
      style={[styles.trace,
        { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border }, style]}>
      <Text accessibilityLiveRegion="polite"
        style={[styles.traceSummary, { color: tokens.text }]}>{traceSummary(steps)}</Text>
      {steps.map((step) => {
        const duration = formatTraceDuration(step.durationMs);
        const isExpanded = expanded.includes(step.id);
        const marker = traceMarkerColors(step.status, tokens);
        return (
          <View key={step.id}
            style={[styles.traceStep, { borderTopColor: tokens.border }]}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
              style={[styles.traceMarker,
                { backgroundColor: marker.backgroundColor,
                  borderColor: marker.borderColor }]}>
              <Text style={[styles.traceMarkerText, { color: marker.color }]}>
                {step.status === "succeeded" ? "✓"
                  : step.status === "failed" ? "!"
                    : step.status === "running" ? "…" : "·"}
              </Text>
            </View>
            <View style={styles.traceBody}>
              <Text style={[styles.bold, { color: tokens.text }]}>{step.label}</Text>
              <Text style={[styles.traceMeta,
                { color: step.status === "failed" ? tokens.danger : tokens.muted },
                step.status === "failed" ? styles.bold : null]}>
                {traceStepStatusLabel(step.status)}{duration ? ` · ${duration}` : ""}
              </Text>
              {step.description ? (
                <Text style={{ color: tokens.muted }}>{step.description}</Text>
              ) : null}
              {step.detail ? (
                <Pressable onPress={() => toggle(step.id)} accessibilityRole="button"
                  accessibilityLabel={`${isExpanded ? "Hide" : "Show"} details for ${step.label}`}
                  accessibilityState={traceToggleAccessibilityState(isExpanded)}
                  style={styles.traceToggle}>
                  <Text style={[styles.bold, { color: tokens.accent }]}>
                    {isExpanded ? "Hide details" : "Show details"}
                  </Text>
                </Pressable>
              ) : null}
              {step.detail && isExpanded ? (
                <View style={[styles.traceDetail,
                  { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
                  <Text selectable style={{ color: tokens.text }}>{step.detail}</Text>
                </View>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  bold: { fontWeight: "700" },
  attachment: {
    flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1,
    borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, alignSelf: "flex-start",
    maxWidth: "100%",
  },
  attachmentMain: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  attachmentIcon: {
    width: 32, height: 32, borderRadius: 8, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  attachmentBody: { flexShrink: 1 },
  attachmentName: { fontWeight: "600", fontSize: 15 },
  attachmentMeta: { fontSize: 13 },
  remove: {
    minWidth: agentChatMetrics.removeMinWidth,
    minHeight: agentChatMetrics.removeMinHeight,
    alignItems: "center", justifyContent: "center", borderRadius: 8,
  },
  attachmentList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  bubble: {
    borderWidth: 1, paddingVertical: 10, paddingHorizontal: 14, maxWidth: "92%",
  },
  bubbleText: { fontSize: 16, lineHeight: 24 },
  message: { gap: 4 },
  messageHeader: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 4 },
  messageAuthor: { fontWeight: "700", fontSize: 13 },
  messageMeta: { fontSize: 13 },
  messageContent: { gap: 6, maxWidth: "100%" },
  scroller: { borderWidth: 1, borderRadius: 16, overflow: "hidden" },
  scrollerContent: { padding: 16, gap: 16 },
  latest: {
    position: "absolute", right: 16, bottom: 16,
    minHeight: agentChatMetrics.latestMinHeight, borderWidth: 1, borderRadius: 999,
    paddingHorizontal: 14, alignItems: "center", justifyContent: "center",
  },
  trace: { borderWidth: 1, borderRadius: 16, padding: 16 },
  traceSummary: { fontWeight: "600", fontSize: 16, marginBottom: 8 },
  traceStep: { flexDirection: "row", gap: 10, paddingVertical: 8, borderTopWidth: 1 },
  traceMarker: {
    width: 24, height: 24, borderRadius: 999, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  traceMarkerText: { fontSize: 13, fontWeight: "700" },
  traceBody: { flex: 1, gap: 2 },
  traceMeta: { fontSize: 13 },
  traceToggle: {
    minHeight: agentChatMetrics.traceToggleMinHeight, justifyContent: "center",
    alignSelf: "flex-start", paddingHorizontal: 6, marginLeft: -6,
  },
  traceDetail: { borderWidth: 1, borderRadius: 10, padding: 12 },
});
