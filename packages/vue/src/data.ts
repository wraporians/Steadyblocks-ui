import {
  computed, defineComponent, h, inject, onBeforeUnmount, provide, ref, useId, watch,
} from "vue";
import type { ComputedRef, InjectionKey, PropType } from "vue";
import {
  clampPaginationPage, dropdownMenuAligns, dropdownMenuClassName,
  dropdownMenuContentClassName, dropdownMenuItemClassName, dropdownMenuItemVariants,
  dropdownMenuLabelClassName, dropdownMenuNextIndex, dropdownMenuSeparatorClassName,
  dropdownMenuShortcutClassName, dropdownMenuTriggerClassName,
  dropdownMenuTypeaheadIndex, paginationClassName, paginationContentClassName,
  paginationEllipsisClassName, paginationItemClassName, paginationLinkClassName,
  paginationPageLabel, paginationSizes, safeHref, safeTargetRel, scrollAreaClassName,
  scrollAreaOrientations,
  scrollAreaViewportClassName, selectClassName, selectContentClassName,
  selectGroupClassName, selectNextIndex, selectOptionClassName, selectSelectedOption,
  selectSizes, selectTriggerClassName, selectTriggerText, tableAriaSort,
  tableBodyClassName, tableCaptionClassName, tableCellClassName, tableClassName,
  tableFooterClassName, tableHeadClassName, tableHeaderClassName,
  tableNextSortDirection, tableRowClassName, tableSizes, tableWrapperClassName,
} from "@wrapcraft/core";
import type {
  DropdownMenuAlign, DropdownMenuItemVariant, PaginationSize, ScrollAreaOrientation,
  SelectOption, SelectSize, TableSize, TableSortDirection,
} from "@wrapcraft/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ------------------------------ DropdownMenu ------------------------------ */

interface DropdownMenuContextValue {
  open: boolean;
  disabled?: boolean;
  align: DropdownMenuAlign;
  triggerId: string;
  contentId: string;
  setOpen: (open: boolean) => void;
  registerTrigger: (el: HTMLElement | null) => void;
  registerContent: (el: HTMLElement | null) => void;
  focusTrigger: () => void;
  focusItem: (position: "first" | "last") => void;
}
const dropdownMenuKey: InjectionKey<ComputedRef<DropdownMenuContextValue>> =
  Symbol("wc-dropdown-menu");

export const DropdownMenu = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenu",
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    align: {
      type: String as PropType<DropdownMenuAlign>, default: "start",
      validator: validator(dropdownMenuAligns),
    },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  emits: ["update:open"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const baseId = computed(() => props.id ?? `wc-dropdown-menu-${generatedId}`);
    const internal = ref(Boolean(props.defaultOpen));
    const isOpen = computed(() => props.open ?? internal.value);
    const rootRef = ref<HTMLElement | null>(null);
    let triggerEl: HTMLElement | null = null;
    let contentEl: HTMLElement | null = null;
    const setOpen = (next: boolean) => {
      if (props.disabled && next) return;
      if (props.open === undefined) internal.value = next;
      emit("update:open", next);
    };
    const ctx = computed<DropdownMenuContextValue>(() => ({
      open: isOpen.value,
      disabled: props.disabled,
      align: props.align,
      triggerId: `${baseId.value}-trigger`,
      contentId: `${baseId.value}-content`,
      setOpen,
      registerTrigger: (el) => { triggerEl = el; },
      registerContent: (el) => { contentEl = el; },
      focusTrigger: () => triggerEl?.focus(),
      focusItem: (position) => {
        requestAnimationFrame(() => {
          const items = [...(contentEl?.querySelectorAll<HTMLElement>(
            '[role="menuitem"]:not([disabled])') ?? [])];
          (position === "first" ? items[0] : items[items.length - 1])?.focus();
        });
      },
    }));
    provide(dropdownMenuKey, ctx);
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
        class: dropdownMenuClassName(attrClass(attrs)),
        "data-state": isOpen.value ? "open" : "closed",
      }, slots.default?.());
    };
  },
});

export const DropdownMenuTrigger = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuTrigger",
  inheritAttrs: false,
  props: { disabled: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    const ctx = inject(dropdownMenuKey, undefined);
    return () => {
      const { class: _class, onClick, onKeydown, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (e: MouseEvent) => void; onKeydown?: (e: KeyboardEvent) => void;
      };
      const disabled = props.disabled || ctx?.value.disabled;
      return h("button", {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerTrigger(el as HTMLElement | null),
        type: "button",
        id: ctx?.value.triggerId,
        class: dropdownMenuTriggerClassName(attrClass(attrs)),
        "aria-haspopup": "menu",
        "aria-expanded": String(ctx?.value.open ?? false),
        "aria-controls": ctx?.value.contentId,
        disabled: disabled || undefined,
        onClick: (event: MouseEvent) => {
          if (!disabled) ctx?.value.setOpen(!ctx.value.open);
          onClick?.(event);
        },
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (disabled || event.defaultPrevented) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            ctx?.value.setOpen(true);
            ctx?.value.focusItem(event.key === "ArrowDown" ? "first" : "last");
          }
        },
      }, [...(slots.default?.() ?? []), h("span", { "aria-hidden": "true" }, "▾")]);
    };
  },
});

export const DropdownMenuContent = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuContent",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(dropdownMenuKey, undefined);
    let query = "";
    let queryAt = 0;
    return () => {
      const { class: _class, onKeydown, ...rest } = attrs as Record<string, unknown> & {
        onKeydown?: (e: KeyboardEvent) => void;
      };
      return h("div", {
        ...rest,
        ref: (el: unknown) => ctx?.value.registerContent(el as HTMLElement | null),
        id: ctx?.value.contentId,
        role: "menu",
        "aria-labelledby": ctx?.value.triggerId,
        hidden: !ctx?.value.open || undefined,
        "data-state": ctx?.value.open ? "open" : "closed",
        class: dropdownMenuContentClassName(ctx?.value.align, attrClass(attrs)),
        onKeydown: (event: KeyboardEvent) => {
          onKeydown?.(event);
          if (!ctx?.value.open) return;
          const root = event.currentTarget as HTMLElement;
          const items = [...root.querySelectorAll<HTMLElement>('[role="menuitem"]')];
          const states = items.map((el) => ({
            disabled: el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true",
            label: el.dataset.label ?? el.textContent ?? "",
          }));
          const current = items.indexOf(document.activeElement as HTMLElement);
          if (event.key === "Escape") {
            event.preventDefault(); ctx.value.setOpen(false); ctx.value.focusTrigger(); return;
          }
          if (event.key === "Tab") { ctx.value.setOpen(false); return; }
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            items[dropdownMenuNextIndex(states, current, event.key)]?.focus();
            return;
          }
          if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
            const now = Date.now();
            query = now - queryAt < 700 ? query + event.key : event.key;
            queryAt = now;
            const index = dropdownMenuTypeaheadIndex(states, current, query);
            if (index !== current) items[index]?.focus();
          }
        },
      }, slots.default?.());
    };
  },
});

export const DropdownMenuItem = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuItem",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<DropdownMenuItemVariant>, default: "default",
      validator: validator(dropdownMenuItemVariants),
    },
    disabled: { type: Boolean, default: false },
  },
  emits: ["select"],
  setup(props, { attrs, emit, slots }) {
    const ctx = inject(dropdownMenuKey, undefined);
    return () => {
      const { class: _class, onClick, ...rest } = attrs as Record<string, unknown> & {
        onClick?: (e: MouseEvent) => void;
      };
      const children = slots.default?.() ?? [];
      const text = children.length === 1 && typeof children[0]?.children === "string"
        ? children[0].children : undefined;
      return h("button", {
        ...rest,
        type: "button",
        role: "menuitem",
        tabindex: -1,
        "data-label": text,
        "data-variant": props.variant,
        disabled: props.disabled || undefined,
        "aria-disabled": props.disabled || undefined,
        class: dropdownMenuItemClassName(props.variant, attrClass(attrs)),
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

export const DropdownMenuLabel = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuLabel",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", { ...rest, class: dropdownMenuLabelClassName(attrClass(attrs)) },
        slots.default?.());
    };
  },
});

export const DropdownMenuSeparator = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuSeparator",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("hr", {
        ...rest, "aria-hidden": "true",
        class: dropdownMenuSeparatorClassName(attrClass(attrs)),
      });
    };
  },
});

export const DropdownMenuShortcut = /*#__PURE__*/ defineComponent({
  name: "WcDropdownMenuShortcut",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("span", {
        ...rest, "aria-hidden": "true",
        class: dropdownMenuShortcutClassName(attrClass(attrs)),
      }, slots.default?.());
    };
  },
});

/* --------------------------------- Select --------------------------------- */

export const Select = /*#__PURE__*/ defineComponent({
  name: "WcSelect",
  inheritAttrs: false,
  props: {
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    options: { type: Array as PropType<SelectOption[]>, default: () => [] },
    placeholder: { type: String, default: "Select an option" },
    size: {
      type: String as PropType<SelectSize>, default: "md",
      validator: validator(selectSizes),
    },
    name: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internal = ref(props.defaultValue ?? "");
    const open = ref(false);
    const highlighted = ref(-1);
    const rootRef = ref<HTMLElement | null>(null);
    let query = "";
    let queryAt = 0;
    const currentValue = computed(() => props.modelValue ?? internal.value);
    const setOpen = (next: boolean) => {
      if (props.disabled && next) return;
      if (next) {
        const selected = props.options.findIndex((o) => o.value === currentValue.value);
        highlighted.value = selected >= 0 && !props.options[selected]?.disabled
          ? selected : selectNextIndex(props.options, -1, "ArrowDown");
      }
      open.value = next;
    };
    const commit = (index: number) => {
      const option = props.options[index];
      if (!option || option.disabled) return;
      if (props.modelValue === undefined) internal.value = option.value;
      emit("update:modelValue", option.value);
      open.value = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.value && !rootRef.value.contains(event.target as Node)) open.value = false;
    };
    watch(open, (isOpen) => {
      if (isOpen) document.addEventListener("pointerdown", onPointerDown);
      else document.removeEventListener("pointerdown", onPointerDown);
    });
    onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));

    return () => {
      const baseId = props.id ?? `wc-select-${generatedId}`;
      const triggerId = `${baseId}-trigger`;
      const listboxId = `${baseId}-listbox`;
      const labelId = props.label || slots.label ? `${baseId}-label` : undefined;
      const descriptionId = props.description || slots.description
        ? `${baseId}-description` : undefined;
      const errorId = props.error || slots.error ? `${baseId}-error` : undefined;
      const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
      const { class: _class, ...rest } = attrs;
      let lastGroup: string | undefined;
      return h("div", {
        ...rest,
        ref: rootRef,
        id: props.id,
        class: selectClassName(props.size, attrClass(attrs)),
        "data-state": open.value ? "open" : "closed",
        "data-disabled": props.disabled || undefined,
        "data-invalid": errorId ? true : undefined,
      }, [
        labelId
          ? h("label", { class: "wc-field__label", id: labelId, for: triggerId }, [
              ...(slots.label?.() ?? [props.label]),
              props.required
                ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *")
                : null,
            ])
          : null,
        descriptionId
          ? h("p", { class: "wc-field__description", id: descriptionId },
              slots.description?.() ?? props.description)
          : null,
        h("button", {
          type: "button",
          id: triggerId,
          class: selectTriggerClassName(),
          role: "combobox",
          "aria-haspopup": "listbox",
          "aria-expanded": String(open.value),
          "aria-controls": listboxId,
          "aria-activedescendant": open.value && highlighted.value >= 0
            ? `${baseId}-option-${highlighted.value}` : undefined,
          "aria-labelledby": labelId,
          "aria-describedby": describedBy,
          "aria-invalid": errorId ? "true" : undefined,
          "aria-required": props.required || undefined,
          disabled: props.disabled || undefined,
          onClick: () => setOpen(!open.value),
          onKeydown: (event: KeyboardEvent) => {
            if (props.disabled) return;
            if (!open.value && ["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
              event.preventDefault(); setOpen(true); return;
            }
            if (!open.value) return;
            if (event.key === "Escape") { event.preventDefault(); open.value = false; return; }
            if (event.key === "Tab") { open.value = false; return; }
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              highlighted.value = selectNextIndex(props.options, highlighted.value, event.key);
              return;
            }
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault(); commit(highlighted.value); return;
            }
            if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
              const now = Date.now();
              query = now - queryAt < 700 ? query + event.key : event.key;
              queryAt = now;
              const states = props.options.map((o) => ({ disabled: o.disabled, label: o.label }));
              const index = dropdownMenuTypeaheadIndex(states, highlighted.value, query);
              if (index !== highlighted.value) highlighted.value = index;
            }
          },
        }, [
          h("span", {
            class: "wc-select__value",
            "data-placeholder": selectSelectedOption(props.options, currentValue.value)
              ? undefined : true,
          }, selectTriggerText(props.options, currentValue.value, props.placeholder)),
          h("span", { class: "wc-select__chevron", "aria-hidden": "true" }, "▾"),
        ]),
        props.name
          ? h("input", { type: "hidden", name: props.name, value: currentValue.value })
          : null,
        h("div", {
          id: listboxId,
          role: "listbox",
          "aria-labelledby": labelId ?? triggerId,
          hidden: !open.value || undefined,
          class: selectContentClassName(),
        }, props.options.map((option, index) => {
          const group = option.group && option.group !== lastGroup ? option.group : undefined;
          lastGroup = option.group;
          return h("div", {
            key: option.value,
            class: option.group ? selectGroupClassName() : undefined,
            role: option.group ? "group" : undefined,
            "aria-label": option.group,
          }, [
            group
              ? h("div", { class: "wc-select__group-label", "aria-hidden": "true" }, group)
              : null,
            h("div", {
              id: `${baseId}-option-${index}`,
              role: "option",
              "aria-selected": String(option.value === currentValue.value),
              "aria-disabled": option.disabled || undefined,
              "data-highlighted": index === highlighted.value || undefined,
              class: selectOptionClassName(),
              onMouseenter: () => { if (!option.disabled) highlighted.value = index; },
              onClick: () => commit(index),
            }, [
              h("span", { class: "wc-select__check", "aria-hidden": "true" },
                option.value === currentValue.value ? "✓" : ""),
              option.label,
            ]),
          ]);
        })),
        errorId
          ? h("p", { class: "wc-field__error", id: errorId, role: "alert" },
              slots.error?.() ?? props.error)
          : null,
      ]);
    };
  },
});

/* ---------------------------------- Table --------------------------------- */

function simplePart(
  name: string, tag: string, className: (extra?: string) => string,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, { attrs, slots }) {
      return () => {
        const { class: _class, ...rest } = attrs;
        return h(tag, { ...rest, class: className(attrClass(attrs)) }, slots.default?.());
      };
    },
  });
}

export const Table = /*#__PURE__*/ defineComponent({
  name: "WcTable",
  inheritAttrs: false,
  props: {
    size: {
      type: String as PropType<TableSize>, default: "md",
      validator: validator(tableSizes),
    },
    striped: { type: Boolean, default: false },
    caption: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("div", { class: tableWrapperClassName() }, [
        h("table", {
          ...rest,
          class: tableClassName(props.size, props.striped, attrClass(attrs)),
          "data-size": props.size,
          "data-striped": props.striped || undefined,
        }, [
          props.caption || slots.caption
            ? h("caption", { class: tableCaptionClassName() },
                slots.caption?.() ?? props.caption)
            : null,
          ...(slots.default?.() ?? []),
        ]),
      ]);
    };
  },
});
export const TableCaption = simplePart("WcTableCaption", "caption", tableCaptionClassName);
export const TableHeader = simplePart("WcTableHeader", "thead", tableHeaderClassName);
export const TableBody = simplePart("WcTableBody", "tbody", tableBodyClassName);
export const TableFooter = simplePart("WcTableFooter", "tfoot", tableFooterClassName);
export const TableCell = simplePart("WcTableCell", "td", tableCellClassName);

export const TableRow = /*#__PURE__*/ defineComponent({
  name: "WcTableRow",
  inheritAttrs: false,
  props: { selected: { type: Boolean, default: false } },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("tr", {
        ...rest,
        class: tableRowClassName(attrClass(attrs)),
        "data-selected": props.selected || undefined,
        "aria-selected": props.selected || undefined,
      }, slots.default?.());
    };
  },
});

export const TableHead = /*#__PURE__*/ defineComponent({
  name: "WcTableHead",
  inheritAttrs: false,
  props: {
    sortDirection: {
      type: String as PropType<TableSortDirection>, default: undefined,
      validator: validator(["ascending", "descending", "none"]),
    },
    scope: { type: String, default: "col" },
  },
  emits: ["sort-change"],
  setup(props, { attrs, emit, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      const children = slots.default?.() ?? [];
      const text = children.length === 1 && typeof children[0]?.children === "string"
        ? children[0].children : undefined;
      const sortable = props.sortDirection !== undefined || Boolean(attrs.onSortChange);
      return h("th", {
        ...rest,
        scope: props.scope,
        class: tableHeadClassName(attrClass(attrs)),
        "aria-sort": tableAriaSort(props.sortDirection),
      }, sortable
        ? [h("button", {
            type: "button",
            class: "wc-table__sort",
            "aria-label": text
              ? `Sort by ${text}${props.sortDirection && props.sortDirection !== "none"
                  ? `, currently ${props.sortDirection}` : ""}`
              : undefined,
            onClick: () => emit("sort-change", tableNextSortDirection(props.sortDirection)),
          }, [
            ...children,
            h("span", { "aria-hidden": "true" },
              props.sortDirection === "ascending" ? "↑"
                : props.sortDirection === "descending" ? "↓" : "↕"),
          ])]
        : children);
    };
  },
});

/* ------------------------------- Pagination ------------------------------- */

export const Pagination = /*#__PURE__*/ defineComponent({
  name: "WcPagination",
  inheritAttrs: false,
  props: {
    size: {
      type: String as PropType<PaginationSize>, default: "md",
      validator: validator(paginationSizes),
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("nav", {
        ...rest,
        "aria-label": (attrs["aria-label"] as string | undefined) ?? "Pagination",
        class: paginationClassName(props.size, attrClass(attrs)),
        "data-size": props.size,
      }, slots.default?.());
    };
  },
});
export const PaginationContent =
  simplePart("WcPaginationContent", "ul", paginationContentClassName);
export const PaginationItem = simplePart("WcPaginationItem", "li", paginationItemClassName);

export const PaginationLink = /*#__PURE__*/ defineComponent({
  name: "WcPaginationLink",
  inheritAttrs: false,
  props: {
    page: { type: Number, default: undefined },
    current: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    href: { type: String, default: undefined },
  },
  emits: ["page-change"],
  setup(props, { attrs, emit, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      const label = (attrs["aria-label"] as string | undefined)
        ?? (props.page !== undefined
          ? paginationPageLabel(props.page, props.current) : undefined);
      const children = slots.default?.() ?? [props.page];
      if (props.href && !props.disabled) {
        return h("a", {
          ...rest,
          href: safeHref(props.href),
          rel: safeTargetRel(rest.target as string | undefined, rest.rel as string | undefined),
          class: paginationLinkClassName(attrClass(attrs)),
          "aria-label": label,
          "aria-current": props.current ? "page" : undefined,
        }, children);
      }
      return h("button", {
        ...rest,
        type: "button",
        class: paginationLinkClassName(attrClass(attrs)),
        "aria-label": label,
        "aria-current": props.current ? "page" : undefined,
        disabled: props.disabled || undefined,
        onClick: () => {
          if (props.page !== undefined && !props.disabled) emit("page-change", props.page);
        },
      }, children);
    };
  },
});

function paginationStep(name: string, direction: -1 | 1) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: {
      page: { type: Number, default: 1 },
      totalPages: { type: Number, default: undefined },
      disabled: { type: Boolean, default: undefined },
      href: { type: String, default: undefined },
    },
    emits: ["page-change"],
    setup(props, { attrs, emit, slots }) {
      return () => {
        const target = clampPaginationPage(props.page + direction, props.totalPages);
        const disabled = props.disabled
          ?? (direction < 0 ? props.page <= 1
            : props.totalPages !== undefined && props.page >= props.totalPages);
        const label = (attrs["aria-label"] as string | undefined)
          ?? (direction < 0 ? "Previous page" : "Next page");
        const { "aria-label": _label, ...rest } = attrs;
        const children = slots.default?.()
          ?? [direction < 0 ? "Previous" : "Next"];
        return h(PaginationLink, {
          ...rest,
          page: target,
          disabled,
          href: props.href,
          "aria-label": label,
          onPageChange: (page: number) => emit("page-change", page),
        }, () => direction < 0
          ? [h("span", { "aria-hidden": "true" }, "‹"), " ", ...children]
          : [...children, " ", h("span", { "aria-hidden": "true" }, "›")]);
      };
    },
  });
}
export const PaginationPrevious = paginationStep("WcPaginationPrevious", -1);
export const PaginationNext = paginationStep("WcPaginationNext", 1);

export const PaginationEllipsis = /*#__PURE__*/ defineComponent({
  name: "WcPaginationEllipsis",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("span", {
        ...rest, "aria-hidden": "true",
        class: paginationEllipsisClassName(attrClass(attrs)),
      }, "…");
    };
  },
});

/* ------------------------------- ScrollArea ------------------------------- */

export const ScrollArea = /*#__PURE__*/ defineComponent({
  name: "WcScrollArea",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    orientation: {
      type: String as PropType<ScrollAreaOrientation>, default: "vertical",
      validator: validator(scrollAreaOrientations),
    },
    maxHeight: { type: [String, Number], default: undefined },
    maxWidth: { type: [String, Number], default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, style, ...rest } = attrs;
      const sizeStyle = {
        maxHeight: props.maxHeight,
        maxWidth: props.maxWidth,
      };
      return h("div", {
        ...rest,
        class: scrollAreaClassName(props.orientation, attrClass(attrs)),
        "data-orientation": props.orientation,
        style: [sizeStyle, style],
      }, [
        h("div", {
          role: "region",
          "aria-label": props.label,
          tabindex: 0,
          class: scrollAreaViewportClassName(),
          style: sizeStyle,
        }, slots.default?.()),
      ]);
    };
  },
});
