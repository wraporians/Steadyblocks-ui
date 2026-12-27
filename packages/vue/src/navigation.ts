import {
  computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide, ref, useId, watch,
} from "vue";
import type { ComputedRef, InjectionKey, PropType } from "vue";
import {
  alertDialogActionClassName, alertDialogCancelClassName, alertDialogClassName,
  alertDialogContentClassName, alertDialogDescriptionClassName, alertDialogFooterClassName,
  alertDialogSizes, alertDialogTitleClassName, alertDialogTriggerClassName,
  alertDialogVariants, contextMenuClassName, contextMenuContentClassName,
  contextMenuItemClassName, contextMenuItemVariants, contextMenuLabelClassName,
  contextMenuNextIndex, contextMenuSeparatorClassName, contextMenuShortcutClassName,
  contextMenuTriggerClassName, contextMenuTypeaheadIndex, focusableSelector,
  menubarClassName, menubarContentClassName, menubarItemClassName, menubarItemVariants,
  menubarLabelClassName, menubarMenuClassName, menubarMenuNextIndex, menubarNextIndex,
  menubarSeparatorClassName, menubarShortcutClassName, menubarSizes, menubarTriggerClassName,
  menubarTypeaheadIndex, navigationMenuClassName, navigationMenuContentClassName,
  navigationMenuItemClassName, navigationMenuLinkClassName, navigationMenuListClassName,
  safeHref, safeTargetRel,
  navigationMenuNextIndex, navigationMenuOrientations, navigationMenuTriggerClassName,
  toggleGroupClassName, toggleGroupItemClassName, toggleGroupNextIndex, toggleGroupNextValue,
  toggleGroupOrientations, toggleGroupSizes, toggleGroupTypes, toggleGroupVariants,
  trapTabTarget,
} from "@wrapcraft/core";
import type {
  AlertDialogSize, AlertDialogVariant, ContextMenuItemVariant, MenubarItemVariant,
  MenubarSize, NavigationMenuOrientation, ToggleGroupOrientation, ToggleGroupSize,
  ToggleGroupType, ToggleGroupVariant,
} from "@wrapcraft/core";

/**
 * Navigation primitives (Vue). Same contracts as React: AlertDialog is a
 * modal native <dialog> that must be answered, ContextMenu/Menubar reuse the
 * menu keyboard model, NavigationMenu is a labelled nav of real links, and
 * ToggleGroup is a labelled aria-pressed group with roving tabindex.
 * Controlled forms: v-model:open, v-model (navigation/toggle-group).
 */

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);
type Attrs = Record<string, unknown> & {
  onClick?: (e: MouseEvent) => void; onKeydown?: (e: KeyboardEvent) => void;
};

function menuItems(root: HTMLElement | null): HTMLElement[] {
  return [...(root?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
}
type NextIndex = (items: { disabled?: boolean; label?: string }[], current: number, key: string) => number;
function handleMenuKey(
  event: KeyboardEvent, opts: {
    nextIndex: NextIndex;
    typeahead: (items: { disabled?: boolean; label?: string }[], current: number, q: string) => number;
    query: { query: string; at: number };
    onEscape: () => void;
    onTab?: () => void;
  },
): boolean {
  const root = event.currentTarget as HTMLElement;
  const items = menuItems(root);
  const states = items.map((el) => ({
    disabled: el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true",
    label: el.dataset.label ?? el.textContent ?? "",
  }));
  const current = items.indexOf(document.activeElement as HTMLElement);
  if (event.key === "Escape") { event.preventDefault(); opts.onEscape(); return true; }
  if (event.key === "Tab") { opts.onTab?.(); return true; }
  if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
    event.preventDefault();
    items[opts.nextIndex(states, current, event.key)]?.focus();
    return true;
  }
  if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
    const now = Date.now();
    const query = now - opts.query.at < 700 ? opts.query.query + event.key : event.key;
    opts.query.query = query; opts.query.at = now;
    const index = opts.typeahead(states, current, query);
    if (index !== current) items[index]?.focus();
    return true;
  }
  return false;
}
function slotText(children: unknown): string | undefined {
  const list = children as { children?: unknown }[] | undefined;
  return list?.length === 1 && typeof list[0]?.children === "string"
    ? list[0].children : undefined;
}

/* ------------------------------ AlertDialog ------------------------------- */

interface AlertDialogContextValue {
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  registerTrigger: (el: HTMLElement | null) => void;
}
const alertDialogKey: InjectionKey<ComputedRef<AlertDialogContextValue>> =
  Symbol("wc-alert-dialog");

export const AlertDialog = /*#__PURE__*/ defineComponent({
  name: "WcAlertDialog",
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-alert-dialog-${generatedId}`);
    const internal = ref(Boolean(props.defaultOpen));
    const isOpen = computed(() => props.open ?? internal.value);
    let triggerEl: HTMLElement | null = null;
    const setOpen = (next: boolean) => {
      if (props.disabled && next) return;
      if (props.open === undefined) internal.value = next;
      emit("update:open", next);
    };
    provide(alertDialogKey, computed<AlertDialogContextValue>(() => ({
      open: isOpen.value, disabled: props.disabled,
      triggerId: `${baseId.value}-trigger`, contentId: `${baseId.value}-content`,
      setOpen,
      registerTrigger: (el) => { triggerEl = el; },
    })));
    void triggerEl;
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, id: props.id, class: alertDialogClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed",
      }, slots.default?.());
    };
  },
});

export const AlertDialogTrigger = /*#__PURE__*/ defineComponent({
  name: "WcAlertDialogTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const ctx = inject(alertDialogKey, undefined);
    return () => {
      const { class: _class, onClick, ...rest } = attrs as Attrs;
      const disabled = props.disabled || ctx?.value.disabled;
      return h("button", {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerTrigger(el as HTMLElement | null),
        type: "button", id: ctx?.value.triggerId,
        class: alertDialogTriggerClassName(attrClass(attrs)),
        "aria-haspopup": "dialog",
        "aria-expanded": String(ctx?.value.open ?? false),
        "aria-controls": ctx?.value.contentId,
        disabled: disabled || undefined,
        onClick: (event: MouseEvent) => {
          if (!disabled) ctx?.value.setOpen(true);
          onClick?.(event);
        },
      }, slots.default?.());
    };
  },
});

export const AlertDialogContent = /*#__PURE__*/ defineComponent({
  name: "WcAlertDialogContent",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    description: { type: String, required: true },
    confirmLabel: { type: String, required: true },
    cancelLabel: { type: String, default: "Cancel" },
    variant: {
      type: String as PropType<AlertDialogVariant>, default: "default",
      validator: validator(alertDialogVariants),
    },
    size: {
      type: String as PropType<AlertDialogSize>, default: "md",
      validator: validator(alertDialogSizes),
    },
  },
  emits: ["confirm", "cancel"],
  setup(props, { attrs, emit, slots }) {
    const ctx = inject(alertDialogKey, undefined);
    const dialogRef = ref<HTMLDialogElement | null>(null);
    const cancelRef = ref<HTMLButtonElement | null>(null);
    let opener: Element | null = null;
    const sync = (open: boolean) => {
      const dialog = dialogRef.value;
      if (!dialog) return;
      if (open && !dialog.open) {
        opener = document.activeElement;
        dialog.showModal();
        // Safe choice first: focus cancel, not the destructive action.
        (cancelRef.value ?? dialog).focus();
      } else if (!open && dialog.open) {
        dialog.close();
      }
      if (!open && opener instanceof HTMLElement) {
        opener.focus();
        opener = null;
      }
    };
    onMounted(() => sync(ctx?.value.open ?? false));
    watch(() => ctx?.value.open, (open) => sync(Boolean(open)));
    const cancel = () => { emit("cancel"); ctx?.value.setOpen(false); };
    const confirm = () => { emit("confirm"); ctx?.value.setOpen(false); };
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = ctx?.value.contentId ?? "wc-alert-dialog-content";
      const titleId = `${baseId}-title`;
      const descriptionId = `${baseId}-description`;
      return h("dialog", {
        ...rest,
        ref: dialogRef, id: ctx?.value.contentId, role: "alertdialog",
        "aria-modal": "true", "aria-labelledby": titleId,
        "aria-describedby": descriptionId,
        "data-variant": props.variant, "data-size": props.size,
        class: alertDialogContentClassName(props.size, props.variant, attrClass(attrs)),
        onCancel: (event: Event) => { event.preventDefault(); cancel(); },
        onClose: () => { if (ctx?.value.open) cancel(); },
        onClick: (event: MouseEvent) => {
          // Backdrop clicks do not dismiss an alert dialog.
          if (event.target === dialogRef.value) event.preventDefault();
        },
        onKeydown: (event: KeyboardEvent) => {
          if (event.key !== "Tab" || !dialogRef.value) return;
          const focusables = Array.from(
            dialogRef.value.querySelectorAll<HTMLElement>(focusableSelector));
          const target = trapTabTarget(
            focusables, document.activeElement as HTMLElement, event.shiftKey);
          if (target) { event.preventDefault(); target.focus(); }
        },
      }, [
        h("h2", { class: alertDialogTitleClassName(), id: titleId },
          slots.title?.() ?? props.title),
        h("p", { class: alertDialogDescriptionClassName(), id: descriptionId },
          slots.description?.() ?? props.description),
        slots.default
          ? h("div", { class: "wc-alert-dialog__body" }, slots.default()) : null,
        h("div", { class: alertDialogFooterClassName() }, [
          h("button", {
            type: "button", ref: cancelRef, class: alertDialogCancelClassName(),
            onClick: cancel,
          }, props.cancelLabel),
          h("button", {
            type: "button", class: alertDialogActionClassName(props.variant),
            "data-variant": props.variant, onClick: confirm,
          }, props.confirmLabel),
        ]),
      ]);
    };
  },
});

/* ------------------------------ ContextMenu ------------------------------- */

interface ContextMenuContextValue {
  open: boolean;
  disabled?: boolean;
  label: string;
  triggerId: string;
  contentId: string;
  position: { x: number; y: number } | null;
  setOpen: (open: boolean, position?: { x: number; y: number } | null) => void;
  registerTrigger: (el: HTMLElement | null) => void;
  registerContent: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
  focusItem: (position: "first" | "last") => void;
}
const contextMenuKey: InjectionKey<ComputedRef<ContextMenuContextValue>> =
  Symbol("wc-context-menu");

export const ContextMenu = /*#__PURE__*/ defineComponent({
  name: "WcContextMenu",
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    label: { type: String, required: true },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-context-menu-${generatedId}`);
    const internal = ref(Boolean(props.defaultOpen));
    const isOpen = computed(() => props.open ?? internal.value);
    const position = ref<{ x: number; y: number } | null>(null);
    const rootRef = ref<HTMLElement | null>(null);
    let triggerEl: HTMLElement | null = null;
    let contentEl: HTMLElement | null = null;
    const setOpen = (next: boolean, pos?: { x: number; y: number } | null) => {
      if (props.disabled && next) return;
      if (pos !== undefined) position.value = pos;
      if (props.open === undefined) internal.value = next;
      emit("update:open", next);
    };
    provide(contextMenuKey, computed<ContextMenuContextValue>(() => ({
      open: isOpen.value, disabled: props.disabled, label: props.label,
      position: position.value,
      triggerId: `${baseId.value}-trigger`, contentId: `${baseId.value}-content`,
      setOpen,
      registerTrigger: (el) => { triggerEl = el; },
      registerContent: (el) => { contentEl = el; },
      focusTrigger: () => triggerEl?.focus(),
      focusItem: (which) => {
        requestAnimationFrame(() => {
          const items = menuItems(contentEl).filter((el) => !el.hasAttribute("disabled"));
          (which === "first" ? items[0] : items[items.length - 1])?.focus();
        });
      },
    })));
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
        ...rest, ref: rootRef, id: props.id,
        class: contextMenuClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed",
      }, slots.default?.());
    };
  },
});

export const ContextMenuTrigger = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const ctx = inject(contextMenuKey, undefined);
    let longPress: number | undefined;
    return () => {
      const { class: _class, onContextmenu, onKeydown, ...rest } = attrs as Attrs & {
        onContextmenu?: (e: MouseEvent) => void;
      };
      const disabled = props.disabled || ctx?.value.disabled;
      const openAt = (x: number, y: number, el: HTMLElement) => {
        const rect = el.getBoundingClientRect();
        ctx?.value.setOpen(true, { x: x - rect.left, y: y - rect.top });
        ctx?.value.focusItem("first");
      };
      return h("div", {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerTrigger(el as HTMLElement | null),
        id: ctx?.value.triggerId, tabindex: disabled ? -1 : 0,
        class: contextMenuTriggerClassName(attrClass(attrs)),
        "aria-label": ctx?.value.label, "aria-haspopup": "menu",
        "aria-expanded": String(ctx?.value.open ?? false),
        "aria-controls": ctx?.value.contentId,
        "aria-disabled": disabled || undefined,
        onContextmenu: (event: MouseEvent) => {
          onContextmenu?.(event);
          if (disabled || event.defaultPrevented) return;
          event.preventDefault();
          openAt(event.clientX, event.clientY, event.currentTarget as HTMLElement);
        },
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (disabled || event.defaultPrevented) return;
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            ctx?.value.setOpen(true, null);
            ctx?.value.focusItem("first");
          }
        },
        onPointerdown: (event: PointerEvent) => {
          if (disabled || event.pointerType === "mouse") return;
          const { clientX, clientY } = event;
          const el = event.currentTarget as HTMLElement;
          longPress = window.setTimeout(() => openAt(clientX, clientY, el), 500);
        },
        onPointerup: () => window.clearTimeout(longPress),
      }, slots.default?.());
    };
  },
});

export const ContextMenuContent = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(contextMenuKey, undefined);
    const query = { query: "", at: 0 };
    return () => {
      const { class: _class, onKeydown, style, ...rest } = attrs as Attrs & {
        style?: Record<string, string>;
      };
      const position = ctx?.value.position;
      return h("div", {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerContent(el as HTMLElement | null),
        id: ctx?.value.contentId, role: "menu", "aria-label": ctx?.value.label,
        hidden: !ctx?.value.open || undefined,
        "data-state": ctx?.value.open ? "open" : "closed",
        class: contextMenuContentClassName(attrClass(attrs)),
        style: position
          ? { left: `${position.x}px`, top: `${position.y}px`, ...style } : style,
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!ctx?.value.open) return;
          handleMenuKey(event, {
            nextIndex: contextMenuNextIndex, typeahead: contextMenuTypeaheadIndex, query,
            onEscape: () => { ctx.value.setOpen(false); ctx.value.focusTrigger(); },
            onTab: () => ctx.value.setOpen(false),
          });
        },
      }, slots.default?.());
    };
  },
});

export const ContextMenuItem = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuItem",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<ContextMenuItemVariant>, default: "default",
      validator: validator(contextMenuItemVariants),
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ["select"],
  setup(props, { attrs, emit, slots }) {
    const ctx = inject(contextMenuKey, undefined);
    return () => {
      const { class: _class, onClick, ...rest } = attrs as Attrs;
      const children = slots.default?.() ?? [];
      return h("button", {
        ...rest, type: "button", role: "menuitem", tabindex: -1,
        "data-label": slotText(children), "data-variant": props.variant,
        disabled: props.disabled || undefined,
        "aria-disabled": props.disabled || undefined,
        class: contextMenuItemClassName(props.variant, attrClass(attrs)),
        onClick: (event: MouseEvent) => {
          if (!props.disabled) {
            emit("select");
            ctx?.value.setOpen(false);
            ctx?.value.focusTrigger();
          }
          onClick?.(event);
        },
      }, children);
    };
  },
});

export const ContextMenuLabel = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuLabel", inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", { ...rest, class: contextMenuLabelClassName(attrClass(attrs)) },
        slots.default?.());
    };
  },
});
export const ContextMenuSeparator = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuSeparator", inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("hr", {
        ...rest, "aria-hidden": "true",
        class: contextMenuSeparatorClassName(attrClass(attrs)),
      });
    };
  },
});
export const ContextMenuShortcut = /*#__PURE__*/ defineComponent({
  name: "WcContextMenuShortcut", inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("span", {
        ...rest, "aria-hidden": "true",
        class: contextMenuShortcutClassName(attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* -------------------------------- Menubar --------------------------------- */

interface MenubarContextValue {
  openValue: string | null;
  focusedValue: string | undefined;
  size: MenubarSize;
  baseId: string;
  setOpenValue: (value: string | null) => void;
  setFocusedValue: (value: string) => void;
  register: (value: string, disabled: boolean) => string[];
  focusTrigger: (value: string) => void;
  focusItem: (value: string, position: "first" | "last") => void;
  moveTrigger: (from: string, key: string, open: boolean) => void;
}
const menubarKey: InjectionKey<ComputedRef<MenubarContextValue>> = Symbol("wc-menubar");
interface MenubarMenuContextValue { value: string; triggerId: string; contentId: string }
const menubarMenuKey: InjectionKey<ComputedRef<MenubarMenuContextValue>> =
  Symbol("wc-menubar-menu");

export const Menubar = /*#__PURE__*/ defineComponent({
  name: "WcMenubar",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Menu bar" },
    size: {
      type: String as PropType<MenubarSize>, default: "md",
      validator: validator(menubarSizes),
    },
    id: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-menubar-${generatedId}`);
    const openValue = ref<string | null>(null);
    const focusedValue = ref<string | undefined>(undefined);
    const registry: { value: string; disabled: boolean }[] = [];
    const rootRef = ref<HTMLElement | null>(null);
    const focusTrigger = (value: string) => {
      focusedValue.value = value;
      rootRef.value?.querySelector<HTMLElement>(
        `[data-wc-menubar-trigger="${value}"]`)?.focus();
    };
    const focusItem = (value: string, position: "first" | "last") => {
      requestAnimationFrame(() => {
        const content = rootRef.value?.querySelector<HTMLElement>(
          `[data-wc-menubar-content="${value}"]`);
        const items = menuItems(content ?? null).filter((el) => !el.hasAttribute("disabled"));
        (position === "first" ? items[0] : items[items.length - 1])?.focus();
      });
    };
    const moveTrigger = (from: string, key: string, open: boolean) => {
      const states = registry.map((entry) => ({ disabled: entry.disabled }));
      const current = registry.findIndex((entry) => entry.value === from);
      const next = registry[menubarNextIndex(states, current, key)]?.value;
      if (!next) return;
      if (open) openValue.value = next;
      focusTrigger(next);
    };
    provide(menubarKey, computed<MenubarContextValue>(() => ({
      openValue: openValue.value, focusedValue: focusedValue.value,
      size: props.size, baseId: baseId.value,
      setOpenValue: (value) => { openValue.value = value; },
      setFocusedValue: (value) => { focusedValue.value = value; },
      register: (value, disabled) => {
        const existing = registry.find((entry) => entry.value === value);
        if (existing) existing.disabled = disabled;
        else registry.push({ value, disabled });
        return registry.map((entry) => entry.value);
      },
      focusTrigger, focusItem, moveTrigger,
    })));
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
        openValue.value = null;
      }
    };
    watch(openValue, (value) => {
      if (value) document.addEventListener("pointerdown", onPointerDown);
      else document.removeEventListener("pointerdown", onPointerDown);
    });
    onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, ref: rootRef, id: props.id, role: "menubar",
        "aria-label": props.label, "aria-orientation": "horizontal",
        "data-size": props.size,
        class: menubarClassName(props.size, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export const MenubarMenu = /*#__PURE__*/ defineComponent({
  name: "WcMenubarMenu",
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { attrs, slots }) {
    const bar = inject(menubarKey, undefined);
    provide(menubarMenuKey, computed<MenubarMenuContextValue>(() => {
      const base = `${bar?.value.baseId ?? "wc-menubar"}-${props.value}`;
      return { value: props.value, triggerId: `${base}-trigger`, contentId: `${base}-content` };
    }));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, class: menubarMenuClassName(attrClass(attrs)),
        "data-state": bar?.value.openValue === props.value ? "open" : "closed",
      }, slots.default?.());
    };
  },
});

export const MenubarTrigger = /*#__PURE__*/ defineComponent({
  name: "WcMenubarTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const bar = inject(menubarKey, undefined);
    const menu = inject(menubarMenuKey, undefined);
    return () => {
      const { class: _class, onClick, onKeydown, ...rest } = attrs as Attrs;
      const value = menu?.value.value ?? "";
      const registered = bar ? bar.value.register(value, props.disabled) : [value];
      const open = bar?.value.openValue === value;
      const tabbable = (bar?.value.focusedValue ?? registered[0]) === value;
      const openMenu = (position: "first" | "last") => {
        bar?.value.setOpenValue(value);
        bar?.value.focusItem(value, position);
      };
      return h("button", {
        ...rest, type: "button", role: "menuitem", id: menu?.value.triggerId,
        "data-wc-menubar-trigger": value,
        class: menubarTriggerClassName(attrClass(attrs)),
        "aria-haspopup": "menu", "aria-expanded": String(open),
        "aria-controls": menu?.value.contentId,
        tabindex: tabbable && !props.disabled ? 0 : -1,
        disabled: props.disabled || undefined,
        onFocus: () => bar?.value.setFocusedValue(value),
        onMouseenter: () => {
          if (!props.disabled && bar?.value.openValue && !open) {
            bar.value.setOpenValue(value);
          }
        },
        onClick: (event: MouseEvent) => {
          if (!props.disabled) bar?.value.setOpenValue(open ? null : value);
          onClick?.(event);
        },
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!bar || props.disabled || event.defaultPrevented) return;
          if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            bar.value.moveTrigger(value, event.key, Boolean(bar.value.openValue));
          } else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault(); openMenu("first");
          } else if (event.key === "ArrowUp") {
            event.preventDefault(); openMenu("last");
          } else if (event.key === "Escape" && open) {
            event.preventDefault(); bar.value.setOpenValue(null);
          }
        },
      }, slots.default?.());
    };
  },
});

export const MenubarContent = /*#__PURE__*/ defineComponent({
  name: "WcMenubarContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const bar = inject(menubarKey, undefined);
    const menu = inject(menubarMenuKey, undefined);
    const query = { query: "", at: 0 };
    return () => {
      const { class: _class, onKeydown, ...rest } = attrs as Attrs;
      const value = menu?.value.value ?? "";
      const open = bar?.value.openValue === value;
      return h("div", {
        ...rest, id: menu?.value.contentId, role: "menu",
        "aria-labelledby": menu?.value.triggerId,
        "data-wc-menubar-content": value,
        hidden: !open || undefined, "data-state": open ? "open" : "closed",
        class: menubarContentClassName(attrClass(attrs)),
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!bar || !open) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            bar.value.moveTrigger(value, event.key, true);
            return;
          }
          handleMenuKey(event, {
            nextIndex: menubarMenuNextIndex, typeahead: menubarTypeaheadIndex, query,
            onEscape: () => { bar.value.setOpenValue(null); bar.value.focusTrigger(value); },
            onTab: () => bar.value.setOpenValue(null),
          });
        },
      }, slots.default?.());
    };
  },
});

export const MenubarItem = /*#__PURE__*/ defineComponent({
  name: "WcMenubarItem",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<MenubarItemVariant>, default: "default",
      validator: validator(menubarItemVariants),
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ["select"],
  setup(props, { attrs, emit, slots }) {
    const bar = inject(menubarKey, undefined);
    const menu = inject(menubarMenuKey, undefined);
    return () => {
      const { class: _class, onClick, ...rest } = attrs as Attrs;
      const children = slots.default?.() ?? [];
      return h("button", {
        ...rest, type: "button", role: "menuitem", tabindex: -1,
        "data-label": slotText(children), "data-variant": props.variant,
        disabled: props.disabled || undefined,
        "aria-disabled": props.disabled || undefined,
        class: menubarItemClassName(props.variant, attrClass(attrs)),
        onClick: (event: MouseEvent) => {
          if (!props.disabled) {
            emit("select");
            bar?.value.setOpenValue(null);
            if (menu) bar?.value.focusTrigger(menu.value.value);
          }
          onClick?.(event);
        },
      }, children);
    };
  },
});

export const MenubarLabel = /*#__PURE__*/ defineComponent({
  name: "WcMenubarLabel", inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", { ...rest, class: menubarLabelClassName(attrClass(attrs)) },
        slots.default?.());
    };
  },
});
export const MenubarSeparator = /*#__PURE__*/ defineComponent({
  name: "WcMenubarSeparator", inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("hr", {
        ...rest, "aria-hidden": "true",
        class: menubarSeparatorClassName(attrClass(attrs)),
      });
    };
  },
});
export const MenubarShortcut = /*#__PURE__*/ defineComponent({
  name: "WcMenubarShortcut", inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("span", {
        ...rest, "aria-hidden": "true",
        class: menubarShortcutClassName(attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* ---------------------------- NavigationMenu ------------------------------ */

interface NavigationMenuContextValue {
  openValue: string | null;
  orientation: NavigationMenuOrientation;
  baseId: string;
  setOpenValue: (value: string | null) => void;
  register: (value: string, disabled: boolean) => void;
  focusTrigger: (value: string) => void;
  focusFirstLink: (value: string) => void;
  moveTrigger: (from: string, key: string) => void;
}
const navigationMenuKey: InjectionKey<ComputedRef<NavigationMenuContextValue>> =
  Symbol("wc-navigation-menu");
interface NavigationMenuItemContextValue { value: string; triggerId: string; contentId: string }
const navigationMenuItemKey: InjectionKey<ComputedRef<NavigationMenuItemContextValue>> =
  Symbol("wc-navigation-menu-item");

export const NavigationMenu = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenu",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Main" },
    orientation: {
      type: String as PropType<NavigationMenuOrientation>, default: "horizontal",
      validator: validator(navigationMenuOrientations),
    },
    modelValue: { type: String as PropType<string | null>, default: undefined },
    defaultValue: { type: String as PropType<string | null>, default: null },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-navigation-menu-${generatedId}`);
    const internal = ref<string | null>(props.defaultValue);
    const openValue = computed(() =>
      props.modelValue !== undefined ? props.modelValue : internal.value);
    const registry: { value: string; disabled: boolean }[] = [];
    const rootRef = ref<HTMLElement | null>(null);
    const setOpenValue = (next: string | null) => {
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
    };
    const focusTrigger = (value: string) => {
      rootRef.value?.querySelector<HTMLElement>(
        `[data-wc-nav-trigger="${value}"]`)?.focus();
    };
    provide(navigationMenuKey, computed<NavigationMenuContextValue>(() => ({
      openValue: openValue.value, orientation: props.orientation,
      baseId: baseId.value, setOpenValue,
      register: (value, disabled) => {
        const existing = registry.find((entry) => entry.value === value);
        if (existing) existing.disabled = disabled;
        else registry.push({ value, disabled });
      },
      focusTrigger,
      focusFirstLink: (value) => {
        requestAnimationFrame(() => {
          rootRef.value?.querySelector<HTMLElement>(
            `[data-wc-nav-content="${value}"] a[href]`)?.focus();
        });
      },
      moveTrigger: (from, key) => {
        const states = registry.map((entry) => ({ disabled: entry.disabled }));
        const current = registry.findIndex((entry) => entry.value === from);
        const next = registry[
          navigationMenuNextIndex(states, current, key, props.orientation)]?.value;
        if (next) focusTrigger(next);
      },
    })));
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.value && !rootRef.value.contains(event.target as Node)) setOpenValue(null);
    };
    watch(openValue, (value) => {
      if (value) document.addEventListener("pointerdown", onPointerDown);
      else document.removeEventListener("pointerdown", onPointerDown);
    });
    onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("nav", {
        ...rest, ref: rootRef, id: props.id, "aria-label": props.label,
        "data-orientation": props.orientation,
        class: navigationMenuClassName(props.orientation, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export const NavigationMenuList = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenuList", inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("ul", { ...rest, class: navigationMenuListClassName(attrClass(attrs)) },
        slots.default?.());
    };
  },
});

export const NavigationMenuItem = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenuItem",
  inheritAttrs: false,
  props: { value: { type: String, default: "" } },
  setup(props, { attrs, slots }) {
    const nav = inject(navigationMenuKey, undefined);
    provide(navigationMenuItemKey, computed<NavigationMenuItemContextValue>(() => {
      const base = `${nav?.value.baseId ?? "wc-navigation-menu"}-${props.value}`;
      return { value: props.value, triggerId: `${base}-trigger`, contentId: `${base}-content` };
    }));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("li", {
        ...rest, class: navigationMenuItemClassName(attrClass(attrs)),
        "data-state": props.value && nav?.value.openValue === props.value ? "open" : "closed",
      }, slots.default?.());
    };
  },
});

export const NavigationMenuTrigger = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenuTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const nav = inject(navigationMenuKey, undefined);
    const item = inject(navigationMenuItemKey, undefined);
    return () => {
      const { class: _class, onClick, onKeydown, ...rest } = attrs as Attrs;
      const value = item?.value.value ?? "";
      nav?.value.register(value, props.disabled);
      const open = nav?.value.openValue === value && value !== "";
      const moveKeys = nav?.value.orientation === "vertical"
        ? ["ArrowDown", "ArrowUp", "Home", "End"]
        : ["ArrowRight", "ArrowLeft", "Home", "End"];
      return h("button", {
        ...rest, type: "button", id: item?.value.triggerId,
        "data-wc-nav-trigger": value,
        class: navigationMenuTriggerClassName(attrClass(attrs)),
        "aria-expanded": String(open), "aria-controls": item?.value.contentId,
        disabled: props.disabled || undefined,
        onClick: (event: MouseEvent) => {
          if (!props.disabled) nav?.value.setOpenValue(open ? null : value);
          onClick?.(event);
        },
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!nav || props.disabled || event.defaultPrevented) return;
          if (event.key === "Escape" && open) {
            event.preventDefault(); nav.value.setOpenValue(null);
          } else if (event.key === "ArrowDown" && nav.value.orientation === "horizontal") {
            event.preventDefault();
            nav.value.setOpenValue(value);
            nav.value.focusFirstLink(value);
          } else if (moveKeys.includes(event.key)) {
            event.preventDefault(); nav.value.moveTrigger(value, event.key);
          }
        },
      }, [...(slots.default?.() ?? []), h("span", { "aria-hidden": "true" }, "▾")]);
    };
  },
});

export const NavigationMenuContent = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenuContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const nav = inject(navigationMenuKey, undefined);
    const item = inject(navigationMenuItemKey, undefined);
    return () => {
      const { class: _class, onKeydown, ...rest } = attrs as Attrs;
      const value = item?.value.value ?? "";
      const open = nav?.value.openValue === value && value !== "";
      return h("div", {
        ...rest, id: item?.value.contentId, "data-wc-nav-content": value,
        "aria-labelledby": item?.value.triggerId,
        hidden: !open || undefined, "data-state": open ? "open" : "closed",
        class: navigationMenuContentClassName(attrClass(attrs)),
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (event.key === "Escape" && open) {
            event.preventDefault();
            nav?.value.setOpenValue(null);
            nav?.value.focusTrigger(value);
          }
        },
      }, slots.default?.());
    };
  },
});

export const NavigationMenuLink = /*#__PURE__*/ defineComponent({
  name: "WcNavigationMenuLink",
  inheritAttrs: false,
  props: {
    href: { type: String, required: true },
    active: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("a", {
        ...rest, href: safeHref(props.href),
        rel: safeTargetRel(rest.target as string | undefined, rest.rel as string | undefined),
        "aria-current": props.active ? "page" : undefined,
        "data-active": props.active || undefined,
        class: navigationMenuLinkClassName(props.active, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* ------------------------------ ToggleGroup ------------------------------- */

interface ToggleGroupContextValue {
  type: ToggleGroupType;
  pressed: string[];
  orientation: ToggleGroupOrientation;
  disabled?: boolean;
  focusedValue: string | undefined;
  setFocusedValue: (value: string) => void;
  register: (value: string, disabled: boolean) => string[];
  toggle: (value: string) => void;
  moveFocus: (from: string, key: string) => void;
}
const toggleGroupKey: InjectionKey<ComputedRef<ToggleGroupContextValue>> =
  Symbol("wc-toggle-group");

export const ToggleGroup = /*#__PURE__*/ defineComponent({
  name: "WcToggleGroup",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    type: {
      type: String as PropType<ToggleGroupType>, default: "single",
      validator: validator(toggleGroupTypes),
    },
    modelValue: {
      type: [String, Array] as PropType<string | string[]>, default: undefined,
    },
    defaultValue: {
      type: [String, Array] as PropType<string | string[]>, default: undefined,
    },
    variant: {
      type: String as PropType<ToggleGroupVariant>, default: "default",
      validator: validator(toggleGroupVariants),
    },
    size: {
      type: String as PropType<ToggleGroupSize>, default: "md",
      validator: validator(toggleGroupSizes),
    },
    orientation: {
      type: String as PropType<ToggleGroupOrientation>, default: "horizontal",
      validator: validator(toggleGroupOrientations),
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const toArray = (v: string | string[] | undefined): string[] =>
      v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [];
    const internal = ref<string[]>(toArray(props.defaultValue));
    const pressed = computed(() =>
      props.modelValue !== undefined ? toArray(props.modelValue) : internal.value);
    const focusedValue = ref<string | undefined>(undefined);
    const registry: { value: string; disabled: boolean }[] = [];
    const rootRef = ref<HTMLElement | null>(null);
    provide(toggleGroupKey, computed<ToggleGroupContextValue>(() => ({
      type: props.type, pressed: pressed.value, orientation: props.orientation,
      disabled: props.disabled, focusedValue: focusedValue.value,
      setFocusedValue: (value) => { focusedValue.value = value; },
      register: (value, disabled) => {
        const existing = registry.find((entry) => entry.value === value);
        if (existing) existing.disabled = disabled;
        else registry.push({ value, disabled });
        return registry.filter((e) => !e.disabled).map((e) => e.value);
      },
      toggle: (value) => {
        if (props.disabled) return;
        const next = toggleGroupNextValue(pressed.value, value, props.type);
        if (props.modelValue === undefined) internal.value = next;
        emit("update:modelValue", props.type === "multiple" ? next : next[0] ?? "");
      },
      moveFocus: (from, key) => {
        const states = registry.map((entry) => ({ disabled: entry.disabled }));
        const current = registry.findIndex((entry) => entry.value === from);
        const next = registry[
          toggleGroupNextIndex(states, current, key, props.orientation)]?.value;
        if (!next) return;
        focusedValue.value = next;
        rootRef.value?.querySelector<HTMLElement>(
          `[data-wc-toggle-group-item="${next}"]`)?.focus();
      },
    })));
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", {
        ...rest, ref: rootRef, role: "group", "aria-label": props.label,
        "aria-orientation": props.orientation, "data-type": props.type,
        "data-variant": props.variant, "data-size": props.size,
        "data-orientation": props.orientation,
        class: toggleGroupClassName(
          props.variant, props.size, props.orientation, attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

export const ToggleGroupItem = /*#__PURE__*/ defineComponent({
  name: "WcToggleGroupItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const group = inject(toggleGroupKey, undefined);
    return () => {
      const { class: _class, onClick, onKeydown, ...rest } = attrs as Attrs;
      const disabled = props.disabled || group?.value.disabled;
      const enabled = group ? group.value.register(props.value, Boolean(disabled)) : [props.value];
      const pressed = group?.value.pressed.includes(props.value) ?? false;
      const tabbable = (group?.value.focusedValue ?? enabled[0]) === props.value;
      const moveKeys = group?.value.orientation === "vertical"
        ? ["ArrowDown", "ArrowUp", "Home", "End"]
        : ["ArrowRight", "ArrowLeft", "Home", "End"];
      return h("button", {
        ...rest, type: "button", "data-wc-toggle-group-item": props.value,
        class: toggleGroupItemClassName(attrClass(attrs)),
        "aria-pressed": String(pressed), "data-state": pressed ? "on" : "off",
        tabindex: tabbable && !disabled ? 0 : -1,
        disabled: disabled || undefined,
        onFocus: () => group?.value.setFocusedValue(props.value),
        onClick: (event: MouseEvent) => {
          if (!disabled) group?.value.toggle(props.value);
          onClick?.(event);
        },
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!group || disabled || event.defaultPrevented) return;
          if (moveKeys.includes(event.key)) {
            event.preventDefault();
            group.value.moveFocus(props.value, event.key);
          }
        },
      }, slots.default?.());
    };
  },
});
