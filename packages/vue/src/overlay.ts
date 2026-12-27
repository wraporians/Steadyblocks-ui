import { computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide, ref, useId, watch } from "vue";
import type { ComputedRef, InjectionKey, PropType } from "vue";
import {
  drawerClassName, drawerContentClassName, drawerHandleClassName, drawerSides, drawerTriggerClassName,
  focusableSelector, hoverCardClassName, hoverCardCloseDelay, hoverCardContentClassName, hoverCardOpenDelay,
  hoverCardTriggerClassName, isOverlayDismissKey, overlayAligns, overlayDelay, overlaySides,
  popoverClassName, popoverContentClassName, popoverTriggerClassName, safeHref,
  safeTargetRel, sheetClassName, sheetContentClassName,
  sheetSides, sheetTriggerClassName, tooltipClassName, tooltipCloseDelay, tooltipContentClassName,
  tooltipOpenDelay, tooltipTriggerClassName, trapTabTarget,
} from "@wrapcraft/core";
import type { DrawerSide, OverlayAlign, OverlaySide, SheetSide } from "@wrapcraft/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

interface OverlayContextValue {
  open: boolean;
  disabled?: boolean;
  side: OverlaySide;
  align: OverlayAlign;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  registerTrigger: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
}

const rootProps = {
  open: { type: Boolean, default: undefined },
  defaultOpen: { type: Boolean, default: false },
  side: { type: String as PropType<OverlaySide>, default: undefined, validator: validator(overlaySides) },
  align: { type: String as PropType<OverlayAlign>, default: "center", validator: validator(overlayAligns) },
  disabled: { type: Boolean, default: false },
  id: { type: String, default: undefined },
};

function useOverlay(
  prefix: string,
  props: { open?: boolean; defaultOpen?: boolean; side?: OverlaySide; align?: OverlayAlign; disabled?: boolean; id?: string },
  emit: (event: "update:open", value: boolean) => void,
  defaults: { side: OverlaySide; openDelay?: number | (() => number); closeDelay?: number | (() => number) },
) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const baseId = computed(() => props.id ?? `${prefix}-${generatedId}`);
  const internal = ref(Boolean(props.defaultOpen));
  const isOpen = computed(() => props.open ?? internal.value);
  let timers: ReturnType<typeof setTimeout>[] = [];
  let triggerEl: HTMLElement | null = null;
  const cancelTimers = () => { timers.forEach(clearTimeout); timers = []; };
  onBeforeUnmount(cancelTimers);
  const setOpen = (next: boolean) => {
    if (props.disabled && next) return;
    cancelTimers();
    if (props.open === undefined) internal.value = next;
    emit("update:open", next);
  };
  const schedule = (next: boolean, delay: number | (() => number) | undefined) => {
    cancelTimers();
    const ms = overlayDelay(typeof delay === "function" ? delay() : delay, 0);
    if (ms <= 0) { setOpen(next); return; }
    timers.push(setTimeout(() => setOpen(next), ms));
  };
  const ctx = computed<OverlayContextValue>(() => ({
    open: isOpen.value,
    disabled: props.disabled,
    side: props.side ?? defaults.side,
    align: props.align ?? "center",
    triggerId: `${baseId.value}-trigger`,
    contentId: `${baseId.value}-content`,
    setOpen,
    toggle: () => setOpen(!isOpen.value),
    scheduleOpen: () => schedule(true, defaults.openDelay),
    scheduleClose: () => schedule(false, defaults.closeDelay),
    registerTrigger: (el) => { triggerEl = el; },
    focusTrigger: () => triggerEl?.focus(),
  }));
  const onKeydown = (event: KeyboardEvent) => {
    if (isOpen.value && isOverlayDismissKey(event.key)) {
      event.preventDefault();
      setOpen(false);
      triggerEl?.focus();
    }
  };
  return { ctx, isOpen, setOpen, onKeydown };
}

function triggerButton(
  ctx: OverlayContextValue | undefined, triggerClass: (extra?: string) => string,
  attrs: Record<string, unknown>, slots: { default?: () => unknown },
  extra: Record<string, unknown>,
) {
  const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & {
    onClick?: (event: MouseEvent) => void;
  };
  const disabled = Boolean(attrs.disabled) || ctx?.disabled;
  const { __action, ...extraAttrs } = extra as Record<string, unknown> & { __action?: () => void };
  return h(
    "button",
    {
      ...rest,
      ref: (el: unknown) => ctx?.registerTrigger(el as HTMLElement | null),
      type: "button",
      id: ctx?.triggerId,
      class: triggerClass(attrClass(attrs)),
      disabled: disabled || undefined,
      ...extraAttrs,
      onClick: (event: MouseEvent) => {
        if (!disabled) __action?.();
        onClick?.(event);
      },
    },
    slots.default?.() as never,
  );
}

/* --------------------------------- Popover -------------------------------- */

const popoverKey: InjectionKey<ComputedRef<OverlayContextValue>> = Symbol("wc-popover");

export const Popover = /*#__PURE__*/ defineComponent({
  name: "WcPopover",
  inheritAttrs: false,
  props: rootProps,
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const { ctx, isOpen, setOpen, onKeydown } = useOverlay("wc-popover", props, emit as never, { side: "bottom" });
    provide(popoverKey, ctx);
    const rootRef = ref<HTMLElement | null>(null);
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.value && !rootRef.value.contains(event.target as Node)) setOpen(false);
    };
    watch(isOpen, (open) => {
      if (open) document.addEventListener("pointerdown", onPointerDown);
      else document.removeEventListener("pointerdown", onPointerDown);
    });
    onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, ref: rootRef, id: props.id, class: popoverClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed", "data-side": ctx.value.side, onKeydown,
      }, slots.default?.());
    };
  },
});

export const PopoverTrigger = /*#__PURE__*/ defineComponent({
  name: "WcPopoverTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const ctx = inject(popoverKey, undefined);
    return () => triggerButton(ctx?.value, popoverTriggerClassName, { ...attrs, disabled: props.disabled }, slots, {
      "aria-haspopup": "dialog",
      "aria-expanded": String(ctx?.value.open ?? false),
      "aria-controls": ctx?.value.contentId,
      __action: () => ctx?.value.toggle(),
    });
  },
});

export const PopoverContent = /*#__PURE__*/ defineComponent({
  name: "WcPopoverContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(popoverKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: ctx?.value.contentId, role: "dialog",
        "aria-labelledby": attrs["aria-label"] ? undefined : ctx?.value.triggerId,
        hidden: !ctx?.value.open || undefined,
        "data-state": ctx?.value.open ? "open" : "closed", "data-side": ctx?.value.side,
        class: popoverContentClassName(ctx?.value.side, ctx?.value.align, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export const PopoverClose = /*#__PURE__*/ defineComponent({
  name: "WcPopoverClose",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(popoverKey, undefined);
    return () => {
      const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & { onClick?: (e: MouseEvent) => void };
      return h("button", {
        ...rest, type: "button", class: popoverTriggerClassName(attrClass(attrs)),
        onClick: (event: MouseEvent) => { ctx?.value.setOpen(false); ctx?.value.focusTrigger(); onClick?.(event); },
      }, slots.default?.());
    };
  },
});

/* --------------------------------- Tooltip -------------------------------- */

const tooltipKey: InjectionKey<ComputedRef<OverlayContextValue>> = Symbol("wc-tooltip");

export const Tooltip = /*#__PURE__*/ defineComponent({
  name: "WcTooltip",
  inheritAttrs: false,
  props: {
    ...rootProps,
    openDelay: { type: Number, default: tooltipOpenDelay },
    closeDelay: { type: Number, default: tooltipCloseDelay },
  },
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const { ctx, isOpen, onKeydown } = useOverlay("wc-tooltip", props, emit as never, {
      side: "top", openDelay: () => props.openDelay, closeDelay: () => props.closeDelay,
    });
    provide(tooltipKey, ctx);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: props.id, class: tooltipClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed", "data-side": ctx.value.side, onKeydown,
        onMouseenter: () => { if (!props.disabled) ctx.value.scheduleOpen(); },
        onMouseleave: () => ctx.value.scheduleClose(),
        onFocusin: () => { if (!props.disabled) ctx.value.scheduleOpen(); },
        onFocusout: () => ctx.value.scheduleClose(),
      }, slots.default?.());
    };
  },
});

export const TooltipTrigger = /*#__PURE__*/ defineComponent({
  name: "WcTooltipTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const ctx = inject(tooltipKey, undefined);
    return () => triggerButton(ctx?.value, tooltipTriggerClassName, { ...attrs, disabled: props.disabled }, slots, {
      "aria-describedby": ctx?.value.contentId,
    });
  },
});

export const TooltipContent = /*#__PURE__*/ defineComponent({
  name: "WcTooltipContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(tooltipKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: ctx?.value.contentId, role: "tooltip",
        hidden: !ctx?.value.open || undefined,
        "data-state": ctx?.value.open ? "open" : "closed", "data-side": ctx?.value.side,
        class: tooltipContentClassName(ctx?.value.side, ctx?.value.align, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* -------------------------------- HoverCard ------------------------------- */

const hoverCardKey: InjectionKey<ComputedRef<OverlayContextValue>> = Symbol("wc-hover-card");

export const HoverCard = /*#__PURE__*/ defineComponent({
  name: "WcHoverCard",
  inheritAttrs: false,
  props: {
    ...rootProps,
    openDelay: { type: Number, default: hoverCardOpenDelay },
    closeDelay: { type: Number, default: hoverCardCloseDelay },
  },
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const { ctx, isOpen, onKeydown } = useOverlay("wc-hover-card", props, emit as never, {
      side: "bottom", openDelay: () => props.openDelay, closeDelay: () => props.closeDelay,
    });
    provide(hoverCardKey, ctx);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: props.id, class: hoverCardClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed", "data-side": ctx.value.side, onKeydown,
        onMouseenter: () => ctx.value.scheduleOpen(),
        onMouseleave: () => ctx.value.scheduleClose(),
        onFocusin: () => ctx.value.scheduleOpen(),
        onFocusout: (event: FocusEvent) => {
          const root = event.currentTarget as HTMLElement;
          if (!root.contains(event.relatedTarget as Node | null)) ctx.value.scheduleClose();
        },
      }, slots.default?.());
    };
  },
});

export const HoverCardTrigger = /*#__PURE__*/ defineComponent({
  name: "WcHoverCardTrigger",
  inheritAttrs: false,
  props: { href: { type: String, default: undefined } },
  setup(props, { attrs, slots }) {
    const ctx = inject(hoverCardKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      const common = {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerTrigger(el as HTMLElement | null),
        id: ctx?.value.triggerId,
        class: hoverCardTriggerClassName(attrClass(attrs)),
        "aria-expanded": String(ctx?.value.open ?? false),
        "aria-controls": ctx?.value.contentId,
      };
      return props.href
        ? h("a", {
          ...common, href: safeHref(props.href),
          rel: safeTargetRel(rest.target as string | undefined, rest.rel as string | undefined),
        }, slots.default?.())
        : h("button", { ...common, type: "button" }, slots.default?.());
    };
  },
});

export const HoverCardContent = /*#__PURE__*/ defineComponent({
  name: "WcHoverCardContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(hoverCardKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: ctx?.value.contentId, role: "dialog",
        "aria-labelledby": attrs["aria-label"] ? undefined : ctx?.value.triggerId,
        hidden: !ctx?.value.open || undefined,
        "data-state": ctx?.value.open ? "open" : "closed", "data-side": ctx?.value.side,
        class: hoverCardContentClassName(ctx?.value.side, ctx?.value.align, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* ------------------------------ Sheet / Drawer ---------------------------- */

const sheetKey: InjectionKey<ComputedRef<OverlayContextValue>> = Symbol("wc-sheet");
const drawerKey: InjectionKey<ComputedRef<OverlayContextValue>> = Symbol("wc-drawer");

function modalRoot(kind: "sheet" | "drawer", key: InjectionKey<ComputedRef<OverlayContextValue>>) {
  return defineComponent({
    name: kind === "sheet" ? "WcSheet" : "WcDrawer",
    inheritAttrs: false,
    props: {
      open: { type: Boolean, default: undefined },
      defaultOpen: { type: Boolean, default: false },
      side: {
        type: String as PropType<SheetSide | DrawerSide>,
        default: kind === "drawer" ? "bottom" : "right",
        validator: validator(kind === "drawer" ? drawerSides : sheetSides),
      },
      disabled: { type: Boolean, default: false },
      id: { type: String, default: undefined },
    },
    emits: ["update:open"],
    setup(props, { attrs, emit, slots }) {
      const { ctx, isOpen } = useOverlay(`wc-${kind}`, props, emit as never, {
        side: kind === "drawer" ? "bottom" : "right",
      });
      provide(key, ctx);
      return () => {
        const { class: _class, ...rest } = attrs;
        return h("div", {
          ...rest, id: props.id,
          class: (kind === "sheet" ? sheetClassName : drawerClassName)(attrClass(attrs)),
          "data-state": isOpen.value ? "open" : "closed", "data-side": ctx.value.side,
        }, slots.default?.());
      };
    },
  });
}

export const Sheet = modalRoot("sheet", sheetKey);
export const Drawer = modalRoot("drawer", drawerKey);

function modalTrigger(
  name: string, key: InjectionKey<ComputedRef<OverlayContextValue>>,
  triggerClass: (extra?: string) => string,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: { disabled: { type: Boolean, default: false } },
    setup(props, { attrs, slots }) {
      const ctx = inject(key, undefined);
      return () => triggerButton(ctx?.value, triggerClass, { ...attrs, disabled: props.disabled }, slots, {
        "aria-haspopup": "dialog",
        "aria-expanded": String(ctx?.value.open ?? false),
        "aria-controls": ctx?.value.contentId,
        __action: () => ctx?.value.setOpen(true),
      });
    },
  });
}

export const SheetTrigger = modalTrigger("WcSheetTrigger", sheetKey, sheetTriggerClassName);
export const DrawerTrigger = modalTrigger("WcDrawerTrigger", drawerKey, drawerTriggerClassName);

function modalContent(kind: "sheet" | "drawer", key: InjectionKey<ComputedRef<OverlayContextValue>>) {
  return defineComponent({
    name: kind === "sheet" ? "WcSheetContent" : "WcDrawerContent",
    inheritAttrs: false,
    props: {
      title: { type: String, required: true },
      description: { type: String, default: undefined },
      side: { type: String as PropType<SheetSide | DrawerSide>, default: undefined, validator: validator(overlaySides) },
      closeLabel: { type: String, default: undefined },
    },
    setup(props, { attrs, slots }) {
      const ctx = inject(key, undefined);
      const dialogRef = ref<HTMLDialogElement | null>(null);
      let opener: Element | null = null;
      const sync = (open: boolean) => {
        const dialog = dialogRef.value;
        if (!dialog) return;
        if (open && !dialog.open) {
          opener = document.activeElement;
          dialog.showModal();
          (dialog.querySelector<HTMLElement>(focusableSelector) ?? dialog).focus();
        } else if (!open && dialog.open) {
          dialog.close();
        }
        if (!open && opener instanceof HTMLElement) {
          opener.focus();
          opener = null;
        }
      };
      onMounted(() => sync(Boolean(ctx?.value.open)));
      watch(() => ctx?.value.open, (open) => sync(Boolean(open)));
      const close = () => ctx?.value.setOpen(false);
      return () => {
        const { class: _class, ...rest } = attrs;
        const side = props.side ?? ctx?.value.side ?? (kind === "drawer" ? "bottom" : "right");
        const contentId = ctx?.value.contentId ?? `wc-${kind}-content`;
        const titleId = `${contentId}-title`;
        const descriptionId = props.description || slots.description ? `${contentId}-description` : undefined;
        const contentClass = kind === "sheet" ? sheetContentClassName : drawerContentClassName;
        return h("dialog", {
          ...rest,
          ref: dialogRef,
          id: contentId,
          class: contentClass(side, attrClass(attrs)),
          "data-side": side,
          "data-state": ctx?.value.open ? "open" : "closed",
          "aria-modal": "true",
          "aria-labelledby": titleId,
          "aria-describedby": descriptionId,
          onCancel: (event: Event) => { event.preventDefault(); close(); },
          onClose: () => { if (ctx?.value.open) close(); },
          onKeydown: (event: KeyboardEvent) => {
            if (event.key !== "Tab" || !dialogRef.value) return;
            const focusables = Array.from(dialogRef.value.querySelectorAll<HTMLElement>(focusableSelector));
            const target = trapTabTarget(focusables, document.activeElement as HTMLElement, event.shiftKey);
            if (target) { event.preventDefault(); target.focus(); }
          },
          onClick: (event: MouseEvent) => { if (event.target === dialogRef.value) close(); },
        }, [
          kind === "drawer" ? h("div", { class: drawerHandleClassName(), "aria-hidden": "true" }) : null,
          h("div", { class: `wc-${kind}__header` }, [
            h("div", null, [
              h("h2", { class: `wc-${kind}__title`, id: titleId }, slots.title?.() ?? props.title),
              descriptionId
                ? h("p", { class: `wc-${kind}__description`, id: descriptionId }, slots.description?.() ?? props.description)
                : null,
            ]),
            h("button", {
              type: "button", class: `wc-${kind}__close`,
              "aria-label": props.closeLabel ?? `Close ${kind}`, onClick: close,
            }, [h("span", { "aria-hidden": "true" }, "×")]),
          ]),
          slots.default ? h("div", { class: `wc-${kind}__body` }, slots.default()) : null,
          slots.footer ? h("div", { class: `wc-${kind}__footer` }, slots.footer()) : null,
        ]);
      };
    },
  });
}

export const SheetContent = modalContent("sheet", sheetKey);
export const DrawerContent = modalContent("drawer", drawerKey);

function modalClose(
  name: string, key: InjectionKey<ComputedRef<OverlayContextValue>>,
  triggerClass: (extra?: string) => string,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, { attrs, slots }) {
      const ctx = inject(key, undefined);
      return () => {
        const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & { onClick?: (e: MouseEvent) => void };
        return h("button", {
          ...rest, type: "button", class: triggerClass(attrClass(attrs)),
          onClick: (event: MouseEvent) => { ctx?.value.setOpen(false); onClick?.(event); },
        }, slots.default?.());
      };
    },
  });
}

export const SheetClose = modalClose("WcSheetClose", sheetKey, sheetTriggerClassName);
export const DrawerClose = modalClose("WcDrawerClose", drawerKey, drawerTriggerClassName);
