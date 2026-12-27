import { computed, defineComponent, h, inject, provide, ref, useId } from "vue";
import type { ComputedRef, InjectionKey, PropType, VNodeChild } from "vue";
import {
  accordionClassName, accordionContentClassName, accordionItemClassName, accordionOpenValues,
  accordionTriggerClassName, accordionTypes, alertClassName, alertIcon, alertRole, alertVariants,
  collapsibleClassName, collapsibleContentClassName, collapsibleTriggerClassName, nextAccordionValue,
  nextTabValue, tabsActivationModes, tabsClassName, tabsContentClassName, tabsListClassName,
  tabsOrientations, tabsTriggerClassName, toggleClassName, toggleSizes, toggleVariants,
} from "@wrapcraft/core";
import type {
  AccordionType, AlertVariant, TabLike, TabsActivationMode, TabsOrientation, ToggleSize, ToggleVariant,
} from "@wrapcraft/core";

const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "-");
const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ---------------------------------- Alert --------------------------------- */

export const Alert = /*#__PURE__*/ defineComponent({
  name: "WcAlert",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<AlertVariant>, default: "info", validator: validator(alertVariants) },
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        "div",
        {
          ...attrs,
          role: alertRole(props.variant),
          class: alertClassName(props.variant, attrClass(attrs)),
          "data-variant": props.variant,
        },
        [
          h("span", { class: "wc-alert__icon", "aria-hidden": "true" }, alertIcon(props.variant)),
          h("div", { class: "wc-alert__body" }, [
            props.title || slots.title
              ? h("p", { class: "wc-alert__title" }, slots.title?.() ?? props.title)
              : null,
            props.description || slots.description
              ? h("p", { class: "wc-alert__description" }, slots.description?.() ?? props.description)
              : null,
            ...(slots.default?.() ?? []),
          ]),
        ],
      );
  },
});

export const AlertTitle = /*#__PURE__*/ defineComponent({
  name: "WcAlertTitle",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h("p", { ...attrs, class: ["wc-alert__title", attrClass(attrs)].filter(Boolean).join(" ") }, slots.default?.());
  },
});

export const AlertDescription = /*#__PURE__*/ defineComponent({
  name: "WcAlertDescription",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h("p", { ...attrs, class: ["wc-alert__description", attrClass(attrs)].filter(Boolean).join(" ") }, slots.default?.());
  },
});

/* -------------------------------- Accordion ------------------------------- */

interface AccordionContextValue {
  openValues: string[];
  disabled?: boolean;
  headingLevel: number;
  baseId: string;
  toggle: (value: string) => void;
}
const accordionKey: InjectionKey<ComputedRef<AccordionContextValue>> = Symbol("wc-accordion");

export const Accordion = /*#__PURE__*/ defineComponent({
  name: "WcAccordion",
  inheritAttrs: false,
  props: {
    type: { type: String as PropType<AccordionType>, default: "single", validator: validator(accordionTypes) },
    modelValue: { type: [String, Array] as PropType<string | string[]>, default: undefined },
    defaultValue: { type: [String, Array] as PropType<string | string[]>, default: undefined },
    collapsible: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    headingLevel: { type: Number, default: 3 },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-accordion-${generatedId}`);
    const internal = ref<string | string[] | undefined>(props.defaultValue);
    const current = computed(() => props.modelValue ?? internal.value);
    const toggle = (item: string) => {
      const next = nextAccordionValue(props.type, current.value, item, props.collapsible);
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
    };
    provide(
      accordionKey,
      computed<AccordionContextValue>(() => ({
        openValues: accordionOpenValues(current.value),
        disabled: props.disabled,
        headingLevel: props.headingLevel,
        baseId: baseId.value,
        toggle,
      })),
    );
    const onKeydown = (event: KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const root = event.currentTarget as HTMLElement;
      const triggers = Array.from(
        root.querySelectorAll<HTMLButtonElement>("[data-wc-accordion-trigger]:not(:disabled)"),
      );
      const index = triggers.indexOf(document.activeElement as HTMLButtonElement);
      if (index === -1 || !triggers.length) return;
      event.preventDefault();
      const target =
        event.key === "Home" ? triggers[0]
        : event.key === "End" ? triggers[triggers.length - 1]
        : triggers[(index + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length];
      target.focus();
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        { ...rest, id: props.id, class: accordionClassName(attrClass(attrs)), "data-type": props.type, onKeydown },
        slots.default?.(),
      );
    };
  },
});

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
}
const accordionItemKey: InjectionKey<ComputedRef<AccordionItemContextValue>> = Symbol("wc-accordion-item");

export const AccordionItem = /*#__PURE__*/ defineComponent({
  name: "WcAccordionItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const accordion = inject(accordionKey, undefined);
    const item = computed<AccordionItemContextValue>(() => {
      const base = accordion?.value.baseId ?? "wc-accordion";
      const slug = sanitize(props.value);
      return {
        value: props.value,
        open: accordion?.value.openValues.includes(props.value) ?? false,
        disabled: props.disabled || accordion?.value.disabled,
        triggerId: `${base}-${slug}-trigger`,
        contentId: `${base}-${slug}-content`,
      };
    });
    provide(accordionItemKey, item);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          class: accordionItemClassName(attrClass(attrs)),
          "data-state": item.value.open ? "open" : "closed",
          "data-disabled": item.value.disabled || undefined,
        },
        slots.default?.(),
      );
    };
  },
});

export const AccordionTrigger = /*#__PURE__*/ defineComponent({
  name: "WcAccordionTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const accordion = inject(accordionKey, undefined);
    const item = inject(accordionItemKey, undefined);
    return () => {
      const triggerDisabled = props.disabled || item?.value.disabled;
      const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (event: MouseEvent) => void;
      };
      return h(`h${accordion?.value.headingLevel ?? 3}`, { class: "wc-accordion__heading" }, [
        h(
          "button",
          {
            ...rest,
            type: "button",
            id: item?.value.triggerId,
            "data-wc-accordion-trigger": "",
            class: accordionTriggerClassName(attrClass(attrs)),
            "aria-expanded": String(item?.value.open ?? false),
            "aria-controls": item?.value.contentId,
            disabled: triggerDisabled || undefined,
            onClick: (event: MouseEvent) => {
              if (item && !triggerDisabled) accordion?.value.toggle(item.value.value);
              onClick?.(event);
            },
          },
          [
            h("span", null, slots.default?.()),
            h("span", { class: "wc-accordion__chevron", "aria-hidden": "true" }, "▾"),
          ],
        ),
      ]);
    };
  },
});

export const AccordionContent = /*#__PURE__*/ defineComponent({
  name: "WcAccordionContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const item = inject(accordionItemKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          id: item?.value.contentId,
          role: "region",
          "aria-labelledby": item?.value.triggerId,
          hidden: !item?.value.open || undefined,
          class: accordionContentClassName(attrClass(attrs)),
          "data-state": item?.value.open ? "open" : "closed",
        },
        slots.default?.(),
      );
    };
  },
});

/* ------------------------------- Collapsible ------------------------------ */

interface CollapsibleContextValue {
  open: boolean;
  disabled?: boolean;
  triggerId: string;
  contentId: string;
  toggle: () => void;
}
const collapsibleKey: InjectionKey<ComputedRef<CollapsibleContextValue>> = Symbol("wc-collapsible");

export const Collapsible = /*#__PURE__*/ defineComponent({
  name: "WcCollapsible",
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
    const baseId = computed(() => props.id ?? `wc-collapsible-${generatedId}`);
    const internal = ref(props.defaultOpen);
    const isOpen = computed(() => props.open ?? internal.value);
    const toggle = () => {
      if (props.disabled) return;
      const next = !isOpen.value;
      if (props.open === undefined) internal.value = next;
      emit("update:open", next);
    };
    provide(
      collapsibleKey,
      computed<CollapsibleContextValue>(() => ({
        open: isOpen.value,
        disabled: props.disabled,
        triggerId: `${baseId.value}-trigger`,
        contentId: `${baseId.value}-content`,
        toggle,
      })),
    );
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          id: props.id,
          class: collapsibleClassName(attrClass(attrs)),
          "data-state": isOpen.value ? "open" : "closed",
          "data-disabled": props.disabled || undefined,
        },
        slots.default?.(),
      );
    };
  },
});

export const CollapsibleTrigger = /*#__PURE__*/ defineComponent({
  name: "WcCollapsibleTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const collapsible = inject(collapsibleKey, undefined);
    return () => {
      const triggerDisabled = props.disabled || collapsible?.value.disabled;
      const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (event: MouseEvent) => void;
      };
      return h(
        "button",
        {
          ...rest,
          type: "button",
          id: collapsible?.value.triggerId,
          class: collapsibleTriggerClassName(attrClass(attrs)),
          "aria-expanded": String(collapsible?.value.open ?? false),
          "aria-controls": collapsible?.value.contentId,
          disabled: triggerDisabled || undefined,
          onClick: (event: MouseEvent) => {
            if (!triggerDisabled) collapsible?.value.toggle();
            onClick?.(event);
          },
        },
        [
          h("span", null, slots.default?.()),
          h("span", { class: "wc-collapsible__chevron", "aria-hidden": "true" }, "▾"),
        ],
      );
    };
  },
});

export const CollapsibleContent = /*#__PURE__*/ defineComponent({
  name: "WcCollapsibleContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const collapsible = inject(collapsibleKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          id: collapsible?.value.contentId,
          role: "region",
          "aria-labelledby": collapsible?.value.triggerId,
          hidden: !collapsible?.value.open || undefined,
          class: collapsibleContentClassName(attrClass(attrs)),
          "data-state": collapsible?.value.open ? "open" : "closed",
        },
        slots.default?.(),
      );
    };
  },
});

/* ---------------------------------- Tabs ---------------------------------- */

interface TabsContextValue {
  selected?: string;
  orientation: TabsOrientation;
  activationMode: TabsActivationMode;
  baseId: string;
  focused?: string;
  setFocused: (value: string) => void;
  select: (value: string) => void;
  register: (tab: TabLike) => TabLike[];
  tabs: () => TabLike[];
}
const tabsKey: InjectionKey<ComputedRef<TabsContextValue>> = Symbol("wc-tabs");

function effectiveSelected(tabs: TabsContextValue | undefined, registered: TabLike[]): string | undefined {
  if (tabs?.selected !== undefined) return tabs.selected;
  return registered.find((t) => !t.disabled)?.value;
}

export const Tabs = /*#__PURE__*/ defineComponent({
  name: "WcTabs",
  inheritAttrs: false,
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    orientation: { type: String as PropType<TabsOrientation>, default: "horizontal", validator: validator(tabsOrientations) },
    activationMode: { type: String as PropType<TabsActivationMode>, default: "automatic", validator: validator(tabsActivationModes) },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-tabs-${generatedId}`);
    const internal = ref<string | undefined>(props.defaultValue);
    const focused = ref<string | undefined>(undefined);
    const registry: TabLike[] = [];
    const select = (next: string) => {
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
    };
    provide(
      tabsKey,
      computed<TabsContextValue>(() => ({
        selected: props.modelValue ?? internal.value,
        orientation: props.orientation,
        activationMode: props.activationMode,
        baseId: baseId.value,
        focused: focused.value,
        setFocused: (value: string) => { focused.value = value; },
        select,
        register: (tab: TabLike) => {
          const existing = registry.find((t) => t.value === tab.value);
          if (existing) existing.disabled = tab.disabled;
          else registry.push({ ...tab });
          return registry;
        },
        tabs: () => registry,
      })),
    );
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        { ...rest, id: props.id, class: tabsClassName(props.orientation, attrClass(attrs)), "data-orientation": props.orientation },
        slots.default?.(),
      );
    };
  },
});

export const TabsList = /*#__PURE__*/ defineComponent({
  name: "WcTabsList",
  inheritAttrs: false,
  props: { label: { type: String, default: undefined } },
  setup(props, { attrs, slots }) {
    const tabs = inject(tabsKey, undefined);
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          role: "tablist",
          "aria-label": props.label ?? (attrs["aria-label"] as string | undefined),
          "aria-orientation": tabs?.value.orientation ?? "horizontal",
          class: tabsListClassName(attrClass(attrs)),
        },
        slots.default?.(),
      );
    };
  },
});

export const TabsTrigger = /*#__PURE__*/ defineComponent({
  name: "WcTabsTrigger",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const tabs = inject(tabsKey, undefined);
    return () => {
      const ctx = tabs?.value;
      const registered = ctx ? ctx.register({ value: props.value, disabled: props.disabled }) : [{ value: props.value, disabled: props.disabled }];
      const selected = effectiveSelected(ctx, registered) === props.value;
      const tabbable = (ctx?.focused ?? effectiveSelected(ctx, registered)) === props.value;
      const slug = sanitize(props.value);
      const base = ctx?.baseId ?? "wc-tabs";
      const { class: _class, onClick, onKeydown, onFocus, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (event: MouseEvent) => void;
        onKeydown?: (event: KeyboardEvent) => void;
        onFocus?: (event: FocusEvent) => void;
      };
      return h(
        "button",
        {
          ...rest,
          type: "button",
          role: "tab",
          id: `${base}-${slug}-tab`,
          "data-wc-tab-value": props.value,
          class: tabsTriggerClassName(attrClass(attrs)),
          "aria-selected": String(selected),
          "aria-controls": `${base}-${slug}-panel`,
          tabindex: tabbable && !props.disabled ? 0 : -1,
          disabled: props.disabled || undefined,
          onFocus: (event: FocusEvent) => { ctx?.setFocused(props.value); onFocus?.(event); },
          onClick: (event: MouseEvent) => {
            if (!props.disabled) ctx?.select(props.value);
            onClick?.(event);
          },
          onKeydown: (event: KeyboardEvent) => {
            onKeydown?.(event);
            if (!ctx || event.defaultPrevented) return;
            const next = nextTabValue(ctx.tabs(), props.value, event.key, ctx.orientation);
            if (!next) return;
            event.preventDefault();
            ctx.setFocused(next);
            if (ctx.activationMode === "automatic") ctx.select(next);
            const root = (event.currentTarget as HTMLElement).closest(".wc-tabs");
            const el = Array.from(root?.querySelectorAll<HTMLButtonElement>("[data-wc-tab-value]") ?? [])
              .find((node) => node.dataset.wcTabValue === next);
            el?.focus();
          },
        },
        slots.default?.(),
      );
    };
  },
});

export const TabsContent = /*#__PURE__*/ defineComponent({
  name: "WcTabsContent",
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { attrs, slots }) {
    const tabs = inject(tabsKey, undefined);
    return () => {
      const ctx = tabs?.value;
      const selected = effectiveSelected(ctx, ctx?.tabs() ?? []) === props.value;
      const slug = sanitize(props.value);
      const base = ctx?.baseId ?? "wc-tabs";
      const { class: _class, ...rest } = attrs;
      return h(
        "div",
        {
          ...rest,
          role: "tabpanel",
          id: `${base}-${slug}-panel`,
          "aria-labelledby": `${base}-${slug}-tab`,
          tabindex: 0,
          hidden: !selected || undefined,
          class: tabsContentClassName(attrClass(attrs)),
          "data-state": selected ? "active" : "inactive",
        },
        slots.default?.(),
      );
    };
  },
});

/* --------------------------------- Toggle --------------------------------- */

export const Toggle = /*#__PURE__*/ defineComponent({
  name: "WcToggle",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: undefined },
    defaultPressed: { type: Boolean, default: false },
    variant: { type: String as PropType<ToggleVariant>, default: "default", validator: validator(toggleVariants) },
    size: { type: String as PropType<ToggleSize>, default: "md", validator: validator(toggleSizes) },
    disabled: { type: Boolean, default: false },
  },
  emits: ["update:modelValue", "pressedChange"],
  setup(props, { attrs, emit, slots }) {
    const internal = ref(props.defaultPressed);
    return () => {
      const pressed = props.modelValue ?? internal.value;
      const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (event: MouseEvent) => void;
      };
      return h(
        "button",
        {
          ...rest,
          type: "button",
          class: toggleClassName(props.variant, props.size, attrClass(attrs)),
          "data-variant": props.variant,
          "data-size": props.size,
          "data-state": pressed ? "on" : "off",
          "aria-pressed": String(pressed),
          disabled: props.disabled || undefined,
          onClick: (event: MouseEvent) => {
            if (!props.disabled) {
              const next = !pressed;
              if (props.modelValue === undefined) internal.value = next;
              emit("update:modelValue", next);
              emit("pressedChange", next);
            }
            onClick?.(event);
          },
        },
        slots.default?.() as VNodeChild[],
      );
    };
  },
});
