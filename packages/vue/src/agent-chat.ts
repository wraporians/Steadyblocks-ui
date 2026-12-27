import {
  computed, defineComponent, h, nextTick, onMounted, onUpdated, ref, useId,
} from "vue";
import type { PropType } from "vue";
import {
  attachmentClassName, attachmentListClassName, attachmentMetaText,
  attachmentRemoveLabel, attachmentStatuses, bubbleAlignments, bubbleClassName,
  bubblePositions, bubbleVariants, formatTraceDuration, messageAccessibleLabel,
  messageClassName, messageKinds, messageScrollerClassName,
  messageScrollerIsAtBottom, messageScrollerViewportClassName,
  messageStatusLabel, messageStatuses, safeHref, traceClassName, traceStepClassName,
  traceStepStatusLabel, traceSummary,
} from "@wrapcraft/core";
import type {
  AttachmentStatus, BubbleAlignment, BubblePosition, BubbleVariant,
  MessageKind, MessageStatus, TraceStepData,
} from "@wrapcraft/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ------------------------------- Attachment ------------------------------- */

export const Attachment = /*#__PURE__*/ defineComponent({
  name: "WcAttachment",
  inheritAttrs: false,
  props: {
    name: { type: String, required: true },
    sizeBytes: { type: Number, default: undefined },
    mimeType: { type: String, default: undefined },
    status: {
      type: String as PropType<AttachmentStatus>, default: "ready",
      validator: validator(attachmentStatuses),
    },
    progress: { type: Number, default: undefined },
    href: { type: String, default: undefined },
    download: { type: [Boolean, String], default: undefined },
    removable: { type: Boolean, default: false },
    removeLabel: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: ["remove"],
  setup(props, { attrs, emit, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      const meta = attachmentMetaText({
        mimeType: props.mimeType, sizeBytes: props.sizeBytes,
        status: props.status, progress: props.progress,
      });
      const nameNode = props.href
        ? h("a", {
          class: "wc-attachment__name wc-attachment__link",
          href: safeHref(props.href), download: props.download,
        }, props.name)
        : h("span", { class: "wc-attachment__name" }, props.name);
      return h("div", {
        ...rest,
        role: "group",
        "aria-label": `Attachment ${props.name}`,
        "aria-busy": props.status === "uploading" ? "true" : undefined,
        "data-status": props.status,
        class: attachmentClassName(props.status, attrClass(attrs)),
      }, [
        h("span", { class: "wc-attachment__icon", "aria-hidden": "true" }, "▤"),
        h("span", { class: "wc-attachment__body" }, [
          nameNode,
          h("span", {
            class: "wc-attachment__meta",
            role: props.status === "error" ? "alert" : undefined,
          }, meta),
          ...(slots.default?.() ?? []),
        ]),
        props.removable
          ? h("button", {
            type: "button",
            class: "wc-attachment__remove",
            disabled: props.disabled || undefined,
            "aria-label": props.removeLabel ?? attachmentRemoveLabel(props.name),
            onClick: () => emit("remove"),
          }, [h("span", { "aria-hidden": "true" }, "×")])
          : null,
      ]);
    };
  },
});

export const AttachmentList = /*#__PURE__*/ defineComponent({
  name: "WcAttachmentList",
  inheritAttrs: false,
  props: { label: { type: String, default: "Attachments" } },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, role: "group", "aria-label": props.label,
        class: attachmentListClassName(attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* --------------------------------- Bubble --------------------------------- */

export const Bubble = /*#__PURE__*/ defineComponent({
  name: "WcBubble",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<BubbleVariant>, default: "assistant",
      validator: validator(bubbleVariants),
    },
    align: {
      type: String as PropType<BubbleAlignment>, default: undefined,
      validator: validator(bubbleAlignments),
    },
    position: {
      type: String as PropType<BubblePosition>, default: "single",
      validator: validator(bubblePositions),
    },
    label: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest,
        role: props.label ? "group" : undefined,
        "aria-label": props.label,
        "data-variant": props.variant,
        "data-position": props.position,
        class: bubbleClassName(props.variant, props.align, props.position, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* --------------------------------- Message -------------------------------- */

export const Message = /*#__PURE__*/ defineComponent({
  name: "WcMessage",
  inheritAttrs: false,
  props: {
    author: { type: String, required: true },
    kind: {
      type: String as PropType<MessageKind>, default: "assistant",
      validator: validator(messageKinds),
    },
    time: { type: String, default: undefined },
    dateTime: { type: String, default: undefined },
    status: {
      type: String as PropType<MessageStatus>, default: undefined,
      validator: validator(messageStatuses),
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      const busy = props.status === "sending" || props.status === "streaming";
      return h("article", {
        ...rest,
        "data-kind": props.kind,
        "data-status": props.status,
        "aria-label": messageAccessibleLabel({
          author: props.author, time: props.time, status: props.status,
        }),
        "aria-busy": busy ? "true" : undefined,
        class: messageClassName(props.kind, attrClass(attrs)),
      }, [
        h("header", { class: "wc-message__header" }, [
          h("span", { class: "wc-message__author" }, props.author),
          props.time
            ? h("time", { class: "wc-message__time", datetime: props.dateTime }, props.time)
            : null,
          props.status
            ? h("span", {
              class: "wc-message__status",
              "data-status": props.status,
              role: props.status === "failed" ? "alert" : busy ? "status" : undefined,
            }, messageStatusLabel(props.status))
            : null,
        ]),
        h("div", { class: "wc-message__content" }, slots.default?.()),
      ]);
    };
  },
});

/* ----------------------------- MessageScroller ----------------------------- */

export const MessageScroller = /*#__PURE__*/ defineComponent({
  name: "WcMessageScroller",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Conversation" },
    maxHeight: { type: [String, Number], default: undefined },
    autoScroll: { type: Boolean, default: true },
    showScrollButton: { type: Boolean, default: true },
    scrollButtonLabel: { type: String, default: "Scroll to latest message" },
  },
  setup(props, { attrs, slots }) {
    const viewportRef = ref<HTMLElement | null>(null);
    const atBottom = ref(true);
    const scrollToLatest = (smooth = true) => {
      const el = viewportRef.value;
      if (!el) return;
      el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
      atBottom.value = true;
    };
    const followIfAtBottom = () => {
      if (props.autoScroll && atBottom.value) {
        void nextTick(() => scrollToLatest(false));
      }
    };
    onMounted(followIfAtBottom);
    onUpdated(followIfAtBottom);
    return () => {
      const { class: _class, style, ...rest } = attrs;
      const sizeStyle = { maxHeight: props.maxHeight };
      return h("div", {
        ...rest,
        class: messageScrollerClassName(attrClass(attrs)),
        "data-at-bottom": String(atBottom.value),
        style: [sizeStyle, style],
      }, [
        h("div", {
          ref: viewportRef,
          role: "log",
          "aria-label": props.label,
          tabindex: 0,
          class: messageScrollerViewportClassName(),
          style: sizeStyle,
          onScroll: (event: Event) => {
            atBottom.value = messageScrollerIsAtBottom(event.currentTarget as HTMLElement);
          },
        }, slots.default?.()),
        props.showScrollButton && !atBottom.value
          ? h("button", {
            type: "button",
            class: "wc-message-scroller__latest",
            "aria-label": props.scrollButtonLabel,
            onClick: () => scrollToLatest(),
          }, [h("span", { "aria-hidden": "true" }, "↓"), " Latest"])
          : null,
      ]);
    };
  },
});

/* ---------------------------------- Trace ---------------------------------- */

export const Trace = /*#__PURE__*/ defineComponent({
  name: "WcTrace",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Agent trace" },
    steps: { type: Array as PropType<TraceStepData[]>, required: true },
    expandedIds: { type: Array as PropType<string[]>, default: undefined },
    defaultExpandedIds: { type: Array as PropType<string[]>, default: () => [] },
    id: { type: String, default: undefined },
  },
  emits: ["update:expandedIds"],
  setup(props, { attrs, emit }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-trace-${generatedId}`);
    const internal = ref<string[]>([...props.defaultExpandedIds]);
    const expanded = computed(() => props.expandedIds ?? internal.value);
    const toggle = (stepId: string) => {
      const next = expanded.value.includes(stepId)
        ? expanded.value.filter((entry) => entry !== stepId)
        : [...expanded.value, stepId];
      if (props.expandedIds === undefined) internal.value = next;
      emit("update:expandedIds", next);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const running = props.steps.some((step) => step.status === "running");
      return h("section", {
        ...rest,
        id: props.id,
        "aria-label": props.label,
        "aria-busy": running ? "true" : undefined,
        class: traceClassName(attrClass(attrs)),
      }, [
        h("p", { class: "wc-trace__summary", "aria-live": "polite" },
          traceSummary(props.steps)),
        h("ol", { class: "wc-trace__steps" }, props.steps.map((step) => {
          const duration = formatTraceDuration(step.durationMs);
          const isExpanded = expanded.value.includes(step.id);
          const detailId = `${baseId.value}-${step.id}-detail`;
          const toggleId = `${baseId.value}-${step.id}-toggle`;
          return h("li", {
            key: step.id, "data-status": step.status,
            class: traceStepClassName(step.status),
          }, [
            h("span", { class: "wc-trace__marker", "aria-hidden": "true" },
              step.status === "succeeded" ? "✓"
                : step.status === "failed" ? "!"
                  : step.status === "running" ? "…" : "·"),
            h("span", { class: "wc-trace__body" }, [
              h("span", { class: "wc-trace__label" }, step.label),
              h("span", { class: "wc-trace__meta" },
                `${traceStepStatusLabel(step.status)}${duration ? ` · ${duration}` : ""}`),
              step.description
                ? h("span", { class: "wc-trace__description" }, step.description)
                : null,
              step.detail
                ? h("button", {
                  type: "button", id: toggleId, class: "wc-trace__toggle",
                  "aria-expanded": String(isExpanded),
                  "aria-controls": detailId,
                  "aria-label": `${isExpanded ? "Hide" : "Show"} details for ${step.label}`,
                  onClick: () => toggle(step.id),
                }, isExpanded ? "Hide details" : "Show details")
                : null,
              step.detail && isExpanded
                ? h("div", {
                  id: detailId, role: "region", "aria-labelledby": toggleId,
                  class: "wc-trace__detail",
                }, step.detail)
                : null,
            ]),
          ]);
        })),
      ]);
    };
  },
});
