import {
  computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide,
  ref, useId, watch,
} from "vue";
import type { InjectionKey, PropType, Ref } from "vue";
import {
  directionClassName, directions, emptyActionClassName, emptyClassName,
  emptyHeadingTag, emptyVariants, enqueueToast, isRtl, itemClassName,
  itemGroupClassName, itemKind, itemMainClassName, itemSizes, itemVariants,
  markerClassName, markerIcon, markerSizes, markerVariants, resolveDirection,
  sanitizeToastDuration, toastClassName, toastDismissLabel, toastIcon,
  toastLive, toastPositions, toastQueueState, toastRole, toastVariants,
  toastViewportClassName,
  safeHref,
} from "@steadyblocks/core";
import type {
  DirectionValue, EmptyHeadingLevel, EmptyVariant, ItemSize, ItemVariant,
  MarkerSize, MarkerVariant, ToastData, ToastPosition, ToastVariant,
} from "@steadyblocks/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ---------------------------------- Empty ---------------------------------- */

export const Empty = defineComponent({
  name: "SbEmpty",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    variant: {
      type: String as PropType<EmptyVariant>, default: "default",
      validator: validator(emptyVariants),
    },
    headingLevel: { type: Number as PropType<EmptyHeadingLevel>, default: 2 },
    actionLabel: { type: String, default: undefined },
    href: { type: String, default: undefined },
    id: { type: String, default: undefined },
  },
  emits: ["action"],
  setup(props, { attrs, emit, slots }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `sb-empty-${generated}`;
      const action = props.actionLabel
        ? props.href
          ? h("a", { class: "sb-empty__action-button", href: safeHref(props.href) },
            props.actionLabel)
          : h("button", {
            type: "button", class: "sb-empty__action-button",
            onClick: () => emit("action"),
          }, props.actionLabel)
        : null;
      const extra = slots.default?.() ?? [];
      return h("div", {
        ...rest,
        id: props.id,
        role: "status",
        "aria-labelledby": `${baseId}-title`,
        "aria-describedby": props.description ? `${baseId}-description` : undefined,
        "data-variant": props.variant,
        class: emptyClassName(props.variant, attrClass(attrs)),
      }, [
        slots.icon
          ? h("span", { class: "sb-empty__icon", "aria-hidden": "true" }, slots.icon())
          : null,
        h(emptyHeadingTag(props.headingLevel),
          { id: `${baseId}-title`, class: "sb-empty__title" }, props.title),
        props.description
          ? h("p", { id: `${baseId}-description`, class: "sb-empty__description" },
            props.description)
          : null,
        action || extra.length
          ? h("div", { class: emptyActionClassName() }, [action, ...extra])
          : null,
      ]);
    };
  },
});

export const EmptyAction = defineComponent({
  name: "SbEmptyAction",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", { ...rest, class: emptyActionClassName(attrClass(attrs)) },
        slots.default?.());
    };
  },
});

/* ----------------------------------- Item ----------------------------------- */

export const ItemGroup = defineComponent({
  name: "SbItemGroup",
  inheritAttrs: false,
  props: { label: { type: String, default: undefined } },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("ul", {
        ...rest, "aria-label": props.label,
        class: itemGroupClassName(attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export const Item = defineComponent({
  name: "SbItem",
  inheritAttrs: false,
  props: {
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
    meta: { type: String, default: undefined },
    variant: {
      type: String as PropType<ItemVariant>, default: "default",
      validator: validator(itemVariants),
    },
    size: {
      type: String as PropType<ItemSize>, default: "md",
      validator: validator(itemSizes),
    },
    href: { type: String, default: undefined },
    interactive: { type: Boolean, default: false },
    selected: { type: Boolean, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: ["click"],
  setup(props, { attrs, emit, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      const kind = itemKind(props.href, props.interactive);
      const body = [
        slots.media
          ? h("span", { class: "sb-item__media", "aria-hidden": "true" }, slots.media())
          : null,
        h("span", { class: "sb-item__content" }, [
          props.title ? h("span", { class: "sb-item__title" }, props.title) : null,
          props.description
            ? h("span", { class: "sb-item__description" }, props.description) : null,
          props.meta ? h("span", { class: "sb-item__meta" }, props.meta) : null,
          props.selected
            ? h("span", { class: "sb-item__selected" }, "✓ Selected") : null,
          ...(slots.default?.() ?? []),
        ]),
      ];
      const main = kind === "link"
        ? h("a", {
          class: itemMainClassName(kind),
          href: props.disabled ? undefined : safeHref(props.href),
          "aria-disabled": props.disabled ? "true" : undefined,
          "aria-current": props.selected ? "true" : undefined,
        }, body)
        : kind === "button"
          ? h("button", {
            type: "button",
            class: itemMainClassName(kind),
            disabled: props.disabled || undefined,
            "aria-pressed": props.selected === undefined
              ? undefined : String(props.selected),
            onClick: () => emit("click"),
          }, body)
          : h("div", { class: itemMainClassName(kind) }, body);
      return h("li", {
        ...rest,
        "data-variant": props.variant,
        "data-size": props.size,
        "data-selected": props.selected ? "true" : undefined,
        "data-disabled": props.disabled ? "true" : undefined,
        class: itemClassName(props.variant, props.size, attrClass(attrs)),
      }, [
        h("div", { class: "sb-item__row" }, [
          main,
          slots.actions
            ? h("div", { class: "sb-item__actions" }, slots.actions()) : null,
        ]),
      ]);
    };
  },
});

function itemPart(name: string, className: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, { attrs, slots }) {
      return () => {
        const { class: _class, ...rest } = attrs;
        return h("span", {
          ...rest,
          class: [className, attrClass(attrs)].filter(Boolean).join(" "),
        }, slots.default?.());
      };
    },
  });
}
export const ItemMedia = itemPart("SbItemMedia", "sb-item__media");
export const ItemContent = itemPart("SbItemContent", "sb-item__content");
export const ItemTitle = itemPart("SbItemTitle", "sb-item__title");
export const ItemDescription = itemPart("SbItemDescription", "sb-item__description");
export const ItemActions = defineComponent({
  name: "SbItemActions",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest,
        class: ["sb-item__actions", attrClass(attrs)].filter(Boolean).join(" "),
      }, slots.default?.());
    };
  },
});

/* ---------------------------------- Marker ---------------------------------- */

export const Marker = defineComponent({
  name: "SbMarker",
  inheritAttrs: false,
  props: {
    label: { type: String, default: undefined },
    variant: {
      type: String as PropType<MarkerVariant>, default: "default",
      validator: validator(markerVariants),
    },
    size: {
      type: String as PropType<MarkerSize>, default: "md",
      validator: validator(markerSizes),
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("span", {
        ...rest, "data-variant": props.variant,
        class: markerClassName(props.variant, props.size, attrClass(attrs)),
      }, [
        h("span", { class: "sb-marker__icon", "aria-hidden": "true" },
          markerIcon(props.variant)),
        h("span", { class: "sb-marker__label" },
          props.label ?? slots.default?.()),
      ]);
    };
  },
});

/* --------------------------------- Direction --------------------------------- */

export interface DirectionContextValue { dir: DirectionValue; isRTL: boolean }
const directionKey: InjectionKey<Ref<DirectionContextValue>> =
  Symbol("sb-direction");

export const DirectionProvider = defineComponent({
  name: "SbDirectionProvider",
  inheritAttrs: false,
  props: {
    dir: {
      type: String as PropType<DirectionValue>, default: "ltr",
      validator: validator(directions),
    },
  },
  setup(props, { attrs, slots }) {
    const value = computed<DirectionContextValue>(() => {
      const resolved = resolveDirection(props.dir);
      return { dir: resolved, isRTL: isRtl(resolved) };
    });
    provide(directionKey, value);
    return () => {
      const { class: _class, ...rest } = attrs;
      const resolved = value.value.dir;
      return h("div", {
        ...rest, dir: resolved, "data-direction": resolved,
        class: directionClassName(resolved, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});
export const Direction = DirectionProvider;

export function useDirection(): Ref<DirectionContextValue> {
  return inject(directionKey, ref({ dir: "ltr" as DirectionValue, isRTL: false }));
}

/* ----------------------------------- Toast ----------------------------------- */

export const Toast = defineComponent({
  name: "SbToast",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    variant: {
      type: String as PropType<ToastVariant>, default: "info",
      validator: validator(toastVariants),
    },
    duration: { type: Number, default: undefined },
    dismissLabel: { type: String, default: undefined },
    dismissible: { type: Boolean, default: true },
    actionLabel: { type: String, default: undefined },
  },
  emits: ["dismiss", "action"],
  setup(props, { attrs, emit, slots }) {
    const paused = ref(false);
    let remaining = sanitizeToastDuration(props.duration);
    let startedAt: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const clearTimer = () => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      startedAt = null;
    };
    const startTimer = () => {
      clearTimer();
      if (remaining <= 0) return;
      startedAt = Date.now();
      timer = setTimeout(() => emit("dismiss"), remaining);
    };
    const pause = () => {
      if (startedAt !== null) {
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
      }
      clearTimer();
      paused.value = true;
    };
    const resume = () => {
      paused.value = false;
      startTimer();
    };
    onMounted(startTimer);
    onBeforeUnmount(clearTimer);
    watch(() => props.duration, (duration) => {
      remaining = sanitizeToastDuration(duration);
      if (!paused.value) startTimer();
    });
    return () => {
      const { class: _class, ...rest } = attrs;
      const total = sanitizeToastDuration(props.duration);
      return h("div", {
        ...rest,
        role: toastRole(props.variant),
        "aria-live": toastLive(props.variant),
        "aria-atomic": "true",
        "data-variant": props.variant,
        "data-paused": paused.value ? "true" : undefined,
        "data-persistent": total === 0 ? "true" : undefined,
        class: toastClassName(props.variant, attrClass(attrs)),
        onMouseenter: pause,
        onMouseleave: resume,
        onFocusin: pause,
        onFocusout: resume,
        onKeydown: (event: KeyboardEvent) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            emit("dismiss");
          }
        },
      }, [
        h("span", { class: "sb-toast__icon", "aria-hidden": "true" },
          toastIcon(props.variant)),
        h("span", { class: "sb-toast__body" }, [
          h("span", { class: "sb-toast__title" }, props.title),
          props.description
            ? h("span", { class: "sb-toast__description" }, props.description)
            : null,
          ...(slots.default?.() ?? []),
          props.actionLabel
            ? h("button", {
              type: "button", class: "sb-toast__action",
              onClick: () => emit("action"),
            }, props.actionLabel)
            : null,
        ]),
        props.dismissible
          ? h("button", {
            type: "button", class: "sb-toast__dismiss",
            "aria-label": props.dismissLabel ?? toastDismissLabel(props.title),
            onClick: () => emit("dismiss"),
          }, [h("span", { "aria-hidden": "true" }, "×")])
          : null,
      ]);
    };
  },
});

export const ToastViewport = defineComponent({
  name: "SbToastViewport",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Notifications" },
    position: {
      type: String as PropType<ToastPosition>, default: "bottom-end",
      validator: validator(toastPositions),
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, role: "region", "aria-label": props.label,
        "data-position": props.position,
        class: toastViewportClassName(props.position, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export interface ToastInput extends Omit<ToastData, "id"> {
  id?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}
export interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  toasts: Ref<ToastData[]>;
  queuedCount: Ref<number>;
}
const toastKey: InjectionKey<ToastContextValue> = Symbol("sb-toast");

export const ToastProvider = defineComponent({
  name: "SbToastProvider",
  props: {
    position: {
      type: String as PropType<ToastPosition>, default: "bottom-end",
      validator: validator(toastPositions),
    },
    maxToasts: { type: Number, default: undefined },
    label: { type: String, default: "Notifications" },
  },
  setup(props, { slots }) {
    const toasts = ref<ToastData[]>([]);
    const callbacks = new Map<string, { onAction?: () => void; onDismiss?: () => void }>();
    let counter = 0;
    const dismiss = (id: string) => {
      callbacks.get(id)?.onDismiss?.();
      callbacks.delete(id);
      toasts.value = toasts.value.filter((entry) => entry.id !== id);
    };
    const toast = (input: ToastInput): string => {
      counter += 1;
      const id = input.id ?? `sb-toast-${counter}`;
      const { onAction, onDismiss, ...data } = input;
      callbacks.set(id, { onAction, onDismiss });
      toasts.value = enqueueToast(toasts.value, { ...data, id });
      return id;
    };
    const queuedCount = computed(
      () => toastQueueState(toasts.value, props.maxToasts).queuedCount,
    );
    provide(toastKey, { toast, dismiss, toasts, queuedCount });
    return () => {
      const { visible } = toastQueueState(toasts.value, props.maxToasts);
      return [
        ...(slots.default?.() ?? []),
        h(ToastViewport, {
          label: props.label, position: props.position,
          "data-queued-count": queuedCount.value,
        }, () => visible.map((entry) => h(Toast, {
          key: entry.id,
          title: entry.title,
          description: entry.description,
          variant: entry.variant,
          duration: entry.duration,
          actionLabel: entry.actionLabel,
          onAction: () => callbacks.get(entry.id)?.onAction?.(),
          onDismiss: () => dismiss(entry.id),
        }))),
      ];
    };
  },
});

export function useToast(): ToastContextValue {
  const ctx = inject(toastKey, null);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>.");
  return ctx;
}
