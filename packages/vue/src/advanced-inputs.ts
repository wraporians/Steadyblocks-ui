import {
  computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, useId, watch,
} from "vue";
import type { PropType } from "vue";
import {
  addCalendarMonths, calendarClassName, calendarDateLabel, calendarDayClassName,
  calendarKeyboardTarget, calendarMonthGrid, calendarMonthLabel, calendarMonthOf,
  calendarWeekdayNames, carouselCanGoNext, carouselCanGoPrevious, carouselClassName,
  carouselIndex, carouselNextIndex, carouselPreviousIndex, carouselSlideClassName,
  carouselSlideLabel, comboboxClassName, comboboxInputClassName,
  comboboxListboxClassName, comboboxNextIndex, comboboxOptionClassName,
  comboboxSelectedOption, comboboxStatusText, commandClassName, commandGroups,
  commandItemClassName, commandNextIndex, filterComboboxOptions, filterCommandItems,
  isCalendarDate, isCalendarDateDisabled, resizePanels, resizableClassName,
  resizableDirections, resizableHandleClassName, resizableHandleLabel,
  resizableKeyboardDelta, resizablePanelClassName, resizableSizes,
  resizableValueText, sanitizeCarouselAutoPlay,
} from "@wrapcraft/core";
import type {
  CalendarDate, CalendarMonth, CarouselItemData, ComboboxOption, CommandItemData,
  ResizableDirection, ResizablePanelData,
} from "@wrapcraft/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);
const todayString = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/* --------------------------------- Calendar --------------------------------- */

export const Calendar = /*#__PURE__*/ defineComponent({
  name: "WcCalendar",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Choose a date" },
    modelValue: { type: String as PropType<CalendarDate>, default: undefined },
    defaultValue: { type: String as PropType<CalendarDate>, default: undefined },
    month: { type: String as PropType<CalendarMonth>, default: undefined },
    defaultMonth: { type: String as PropType<CalendarMonth>, default: undefined },
    min: { type: String as PropType<CalendarDate>, default: undefined },
    max: { type: String as PropType<CalendarDate>, default: undefined },
    disabledDates: { type: Array as PropType<CalendarDate[]>, default: undefined },
    weekStartsOn: { type: Number as PropType<0 | 1>, default: 1 },
    locale: { type: String, default: "en" },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue", "update:month"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internalValue = ref<CalendarDate | undefined>(props.defaultValue);
    const selected = computed(() => props.modelValue ?? internalValue.value);
    const internalMonth = ref<CalendarMonth>(
      props.defaultMonth ?? calendarMonthOf(props.defaultValue ?? props.modelValue));
    const visibleMonth = computed(() => props.month ?? internalMonth.value);
    const focused = ref<CalendarDate>(
      selected.value && isCalendarDate(selected.value)
        ? selected.value : `${visibleMonth.value}-01`);
    const rootRef = ref<HTMLElement | null>(null);
    const setMonth = (next: CalendarMonth) => {
      if (props.month === undefined) internalMonth.value = next;
      emit("update:month", next);
    };
    const select = (date: CalendarDate) => {
      if (props.disabled || isCalendarDateDisabled(date, props)) return;
      if (props.modelValue === undefined) internalValue.value = date;
      focused.value = date;
      if (calendarMonthOf(date) !== visibleMonth.value) setMonth(calendarMonthOf(date));
      emit("update:modelValue", date);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `wc-calendar-${generated}`;
      const today = todayString();
      const weeks = calendarMonthGrid(visibleMonth.value, props.weekStartsOn);
      const monthLabel = calendarMonthLabel(visibleMonth.value, props.locale);
      const tabbable = weeks.flat().some((d) => d.date === focused.value)
        ? focused.value
        : selected.value && calendarMonthOf(selected.value) === visibleMonth.value
          ? selected.value : weeks.flat().find((d) => d.inMonth)?.date;
      return h("div", {
        ...rest, ref: rootRef, id: props.id,
        "data-disabled": props.disabled || undefined,
        class: calendarClassName(attrClass(attrs)),
      }, [
        h("div", { class: "wc-calendar__header" }, [
          h("button", {
            type: "button", class: "wc-calendar__nav", disabled: props.disabled || undefined,
            "aria-label": "Previous month",
            onClick: () => setMonth(addCalendarMonths(visibleMonth.value, -1)),
          }, "‹"),
          h("p", {
            id: `${baseId}-month`, class: "wc-calendar__month", "aria-live": "polite",
          }, monthLabel),
          h("button", {
            type: "button", class: "wc-calendar__nav", disabled: props.disabled || undefined,
            "aria-label": "Next month",
            onClick: () => setMonth(addCalendarMonths(visibleMonth.value, 1)),
          }, "›"),
        ]),
        h("div", {
          role: "grid", "aria-label": `${props.label}, ${monthLabel}`,
          class: "wc-calendar__grid",
        }, [
          h("div", { role: "row", class: "wc-calendar__row" },
            calendarWeekdayNames(props.weekStartsOn, props.locale).map((name) =>
              h("span", { key: name, role: "columnheader", class: "wc-calendar__weekday" }, name))),
          ...weeks.map((week) => h("div", {
            key: week[0].date, role: "row", class: "wc-calendar__row",
          }, week.map((day) => {
            const isSelected = day.date === selected.value;
            return h("span", {
              key: day.date, role: "gridcell", "aria-selected": String(isSelected),
              class: "wc-calendar__cell",
            }, [h("button", {
              type: "button", class: calendarDayClassName(),
              "data-date": day.date,
              "aria-label": calendarDateLabel(day.date, props.locale),
              "aria-pressed": String(isSelected),
              "aria-current": day.date === today ? "date" : undefined,
              "data-outside-month": !day.inMonth || undefined,
              "data-today": day.date === today || undefined,
              disabled: props.disabled
                || isCalendarDateDisabled(day.date, props) || undefined,
              tabindex: day.date === tabbable ? 0 : -1,
              onFocus: () => { focused.value = day.date; },
              onKeydown: (event: KeyboardEvent) => {
                const target = calendarKeyboardTarget(
                  day.date, event.key, event.shiftKey, props.weekStartsOn);
                if (!target) return;
                event.preventDefault();
                focused.value = target;
                if (calendarMonthOf(target) !== visibleMonth.value) {
                  setMonth(calendarMonthOf(target));
                }
                void nextTick(() => {
                  rootRef.value?.querySelector<HTMLElement>(
                    `[data-date="${target}"]`)?.focus();
                });
              },
              onClick: () => select(day.date),
            }, String(day.day))]);
          }))),
        ]),
        selected.value
          ? h("p", { class: "wc-calendar__selected" },
            `Selected: ${calendarDateLabel(selected.value, props.locale)}`)
          : null,
      ]);
    };
  },
});

/* --------------------------------- Carousel --------------------------------- */

export const Carousel = /*#__PURE__*/ defineComponent({
  name: "WcCarousel",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    items: { type: Array as PropType<CarouselItemData[]>, default: () => [] },
    index: { type: Number, default: undefined },
    defaultIndex: { type: Number, default: 0 },
    loop: { type: Boolean, default: false },
    autoPlay: { type: Number, default: undefined },
    id: { type: String, default: undefined },
  },
  emits: ["update:index"],
  setup(props, { attrs, emit, slots }) {
    const internal = ref(props.defaultIndex);
    const paused = ref(false);
    const hoverFocusPaused = ref(false);
    const rootRef = ref<HTMLElement | null>(null);
    let timer: number | undefined;
    const current = computed(() =>
      carouselIndex(props.index ?? internal.value, props.items.length, props.loop));
    const goTo = (next: number) => {
      const target = carouselIndex(next, props.items.length, props.loop);
      if (props.index === undefined) internal.value = target;
      emit("update:index", target);
    };
    const restart = () => {
      window.clearInterval(timer);
      const interval = sanitizeCarouselAutoPlay(props.autoPlay);
      if (!interval || paused.value || hoverFocusPaused.value || props.items.length < 2) return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      timer = window.setInterval(
        () => goTo(carouselNextIndex(current.value, props.items.length, true)), interval);
    };
    onMounted(restart);
    watch([paused, hoverFocusPaused, current], restart);
    onBeforeUnmount(() => window.clearInterval(timer));
    return () => {
      const { class: _class, ...rest } = attrs;
      const count = props.items.length;
      const slide = props.items[current.value];
      const interval = sanitizeCarouselAutoPlay(props.autoPlay);
      return h("div", {
        ...rest, ref: rootRef, id: props.id, role: "region",
        "aria-roledescription": "carousel", "aria-label": props.label,
        "data-index": current.value, class: carouselClassName(attrClass(attrs)),
        onMouseenter: () => { hoverFocusPaused.value = true; },
        onMouseleave: () => { hoverFocusPaused.value = false; },
        onFocusin: () => { hoverFocusPaused.value = true; },
        onFocusout: () => { hoverFocusPaused.value = false; },
        onKeydown: (event: KeyboardEvent) => {
          const target = event.target as HTMLElement;
          if (target.tagName === "INPUT" || target.tagName === "TEXTAREA"
            || target.dataset.carouselDot !== undefined) return;
          if (event.key === "ArrowRight") goTo(carouselNextIndex(current.value, count, props.loop));
          if (event.key === "ArrowLeft") goTo(carouselPreviousIndex(current.value, count, props.loop));
        },
      }, [
        h("div", { class: "wc-carousel__viewport" }, [
          ...props.items.map((item, i) => h("div", {
            key: item.id, role: "group", "aria-roledescription": "slide",
            "aria-label": carouselSlideLabel(i, count, item.title),
            hidden: i !== current.value || undefined,
            class: carouselSlideClassName(),
          }, slots.item ? slots.item({ item, index: i }) : [
            h("p", { class: "wc-carousel__slide-title" }, item.title),
            item.description
              ? h("p", { class: "wc-carousel__slide-description" }, item.description) : null,
          ])),
          ...(slots.default?.() ?? []),
        ]),
        h("div", { class: "wc-carousel__controls" }, [
          h("button", {
            type: "button", class: "wc-carousel__button", "aria-label": "Previous slide",
            disabled: !carouselCanGoPrevious(current.value, count, props.loop) || undefined,
            onClick: () => goTo(carouselPreviousIndex(current.value, count, props.loop)),
          }, "‹ Previous"),
          h("button", {
            type: "button", class: "wc-carousel__button", "aria-label": "Next slide",
            disabled: !carouselCanGoNext(current.value, count, props.loop) || undefined,
            onClick: () => goTo(carouselNextIndex(current.value, count, props.loop)),
          }, "Next ›"),
          interval ? h("button", {
            type: "button", class: "wc-carousel__button",
            "aria-pressed": String(paused.value),
            onClick: () => { paused.value = !paused.value; },
          }, paused.value ? "Play" : "Pause") : null,
          h("span", { class: "wc-carousel__dots", role: "group", "aria-label": "Choose slide" },
            props.items.map((item, i) => h("button", {
              key: item.id, type: "button", class: "wc-carousel__dot",
              "data-carousel-dot": i,
              "aria-label": `Go to ${carouselSlideLabel(i, count, item.title)}`,
              "aria-current": i === current.value ? "true" : undefined,
              tabindex: i === current.value ? 0 : -1,
              onKeydown: (event: KeyboardEvent) => {
                let target: number | null = null;
                if (event.key === "ArrowRight") target = carouselNextIndex(i, count, true);
                else if (event.key === "ArrowLeft") target = carouselPreviousIndex(i, count, true);
                else if (event.key === "Home") target = 0;
                else if (event.key === "End") target = count - 1;
                if (target === null) return;
                event.preventDefault();
                goTo(target);
                void nextTick(() => rootRef.value?.querySelector<HTMLElement>(
                  `[data-carousel-dot="${target}"]`)?.focus());
              },
              onClick: () => goTo(i),
            }, String(i + 1)))),
        ]),
        h("p", { class: "wc-carousel__status", "aria-live": "polite" },
          slide ? carouselSlideLabel(current.value, count, slide.title) : "No slides"),
      ]);
    };
  },
});

/* --------------------------------- Combobox --------------------------------- */

export const Combobox = /*#__PURE__*/ defineComponent({
  name: "WcCombobox",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    options: { type: Array as PropType<ComboboxOption[]>, default: () => [] },
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    placeholder: { type: String, default: "Type to search" },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    emptyText: { type: String, default: "No options match" },
    name: { type: String, default: undefined },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internal = ref(props.defaultValue ?? "");
    const currentValue = computed(() => props.modelValue ?? internal.value);
    const query = ref<string | null>(null);
    const open = ref(false);
    const highlighted = ref(-1);
    const rootRef = ref<HTMLElement | null>(null);
    const filtered = computed(() => filterComboboxOptions(props.options, query.value ?? ""));
    const commit = (option: ComboboxOption | undefined) => {
      if (!option || option.disabled) return;
      if (props.modelValue === undefined) internal.value = option.value;
      emit("update:modelValue", option.value);
      query.value = null;
      open.value = false;
    };
    const openWith = (nextQuery: string) => {
      highlighted.value = comboboxNextIndex(
        filterComboboxOptions(props.options, nextQuery), -1, "ArrowDown");
      open.value = true;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
        open.value = false; query.value = null;
      }
    };
    watch(open, (isOpen) => {
      if (isOpen) document.addEventListener("pointerdown", onPointerDown);
      else document.removeEventListener("pointerdown", onPointerDown);
    });
    onBeforeUnmount(() => document.removeEventListener("pointerdown", onPointerDown));
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `wc-combobox-${generated}`;
      const selected = comboboxSelectedOption(props.options, currentValue.value);
      const describedBy = [props.description ? `${baseId}-description` : null,
        props.error ? `${baseId}-error` : null].filter(Boolean).join(" ") || undefined;
      let lastGroup: string | undefined;
      return h("div", {
        ...rest, ref: rootRef, id: props.id,
        "data-state": open.value ? "open" : "closed",
        "data-disabled": props.disabled || undefined,
        "data-invalid": props.error ? true : undefined,
        class: comboboxClassName(attrClass(attrs)),
      }, [
        h("label", { class: "wc-combobox__label", for: `${baseId}-input` }, [
          props.label,
          props.required ? h("span", { "aria-hidden": "true" }, " *") : null,
        ]),
        props.description
          ? h("p", { class: "wc-combobox__description", id: `${baseId}-description` },
            props.description) : null,
        h("div", { class: "wc-combobox__control" }, [
          h("input", {
            id: `${baseId}-input`, class: comboboxInputClassName(), type: "text",
            role: "combobox", "aria-expanded": String(open.value),
            "aria-controls": `${baseId}-listbox`, "aria-autocomplete": "list",
            "aria-activedescendant": open.value && highlighted.value >= 0
              ? `${baseId}-option-${highlighted.value}` : undefined,
            "aria-describedby": describedBy,
            "aria-invalid": props.error ? "true" : undefined,
            "aria-required": props.required || undefined,
            placeholder: props.placeholder, disabled: props.disabled || undefined,
            value: query.value ?? selected?.label ?? "", autocomplete: "off",
            onInput: (event: Event) => {
              query.value = (event.target as HTMLInputElement).value;
              openWith(query.value);
            },
            onFocus: () => { if (!props.disabled) openWith(query.value ?? ""); },
            onKeydown: (event: KeyboardEvent) => {
              if (props.disabled) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (!open.value) openWith(query.value ?? "");
                else highlighted.value = comboboxNextIndex(
                  filtered.value, highlighted.value, event.key);
              } else if (open.value && (event.key === "Home" || event.key === "End")) {
                event.preventDefault();
                highlighted.value = comboboxNextIndex(
                  filtered.value, highlighted.value, event.key);
              } else if (open.value && event.key === "Enter") {
                event.preventDefault(); commit(filtered.value[highlighted.value]);
              } else if (event.key === "Escape" || event.key === "Tab") {
                open.value = false; query.value = null;
              }
            },
          }),
          currentValue.value && !props.disabled ? h("button", {
            type: "button", class: "wc-combobox__clear",
            "aria-label": `Clear ${props.label}`,
            onClick: () => {
              if (props.modelValue === undefined) internal.value = "";
              emit("update:modelValue", "");
              query.value = null;
            },
          }, "Clear") : null,
        ]),
        props.name ? h("input", { type: "hidden", name: props.name, value: currentValue.value }) : null,
        h("ul", {
          id: `${baseId}-listbox`, role: "listbox", "aria-label": props.label,
          hidden: !open.value || undefined, class: comboboxListboxClassName(),
        }, filtered.value.length === 0
          ? [h("li", { class: "wc-combobox__empty", role: "presentation" }, props.emptyText)]
          : filtered.value.map((option, i) => {
            const group = option.group && option.group !== lastGroup ? option.group : undefined;
            lastGroup = option.group;
            return h("li", { key: option.value, role: "presentation" }, [
              group ? h("div", { class: "wc-combobox__group-label", "aria-hidden": "true" }, group) : null,
              h("div", {
                id: `${baseId}-option-${i}`, role: "option",
                "aria-selected": String(option.value === currentValue.value),
                "aria-disabled": option.disabled || undefined,
                "data-highlighted": i === highlighted.value || undefined,
                class: comboboxOptionClassName(),
                onMousedown: (event: MouseEvent) => { event.preventDefault(); commit(option); },
                onMouseenter: () => { if (!option.disabled) highlighted.value = i; },
              }, [
                h("span", null, `${option.value === currentValue.value ? "✓ " : ""}${option.label}`),
                option.description
                  ? h("span", { class: "wc-combobox__option-description" }, option.description)
                  : null,
              ]),
            ]);
          })),
        h("p", { class: "wc-combobox__status", "aria-live": "polite" },
          open.value ? comboboxStatusText(filtered.value.length) : ""),
        props.error
          ? h("p", { class: "wc-combobox__error", id: `${baseId}-error`, role: "alert" }, props.error)
          : null,
      ]);
    };
  },
});

/* ---------------------------------- Command ---------------------------------- */

export const Command = /*#__PURE__*/ defineComponent({
  name: "WcCommand",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    items: { type: Array as PropType<CommandItemData[]>, default: () => [] },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    triggerLabel: { type: String, default: undefined },
    placeholder: { type: String, default: "Type a command or search" },
    emptyText: { type: String, default: "No commands match" },
    shortcut: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  emits: ["update:open", "select"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internalOpen = ref(props.defaultOpen);
    const isOpen = computed(() => props.open ?? internalOpen.value);
    const query = ref("");
    const highlighted = ref(-1);
    const dialogRef = ref<HTMLDialogElement | null>(null);
    const triggerRef = ref<HTMLButtonElement | null>(null);
    const inputRef = ref<HTMLInputElement | null>(null);
    const filtered = computed(() => filterCommandItems(props.items, query.value));
    const setOpen = (next: boolean) => {
      if (props.open === undefined) internalOpen.value = next;
      emit("update:open", next);
      if (!next) { query.value = ""; triggerRef.value?.focus(); }
    };
    const choose = (item: CommandItemData | undefined) => {
      if (!item || item.disabled) return;
      emit("select", item);
      setOpen(false);
    };
    watch(isOpen, (next) => {
      void nextTick(() => {
        const dialog = dialogRef.value;
        if (!dialog) return;
        if (next && !dialog.open) {
          if (typeof dialog.showModal === "function") dialog.showModal();
          else dialog.setAttribute("open", "");
          highlighted.value = commandNextIndex(
            filterCommandItems(props.items, ""), -1, "ArrowDown");
          inputRef.value?.focus();
        } else if (!next && dialog.open) dialog.close();
      });
    }, { immediate: true });
    const onShortcut = (event: KeyboardEvent) => {
      if (props.shortcut && (event.metaKey || event.ctrlKey)
        && event.key.toLowerCase() === "k") {
        event.preventDefault(); setOpen(true);
      }
    };
    onMounted(() => document.addEventListener("keydown", onShortcut));
    onBeforeUnmount(() => document.removeEventListener("keydown", onShortcut));
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `wc-command-${generated}`;
      return h("div", { ...rest, id: props.id, class: attrClass(attrs) }, [
        props.triggerLabel ? h("button", {
          type: "button", ref: triggerRef, class: "wc-command-trigger",
          "aria-haspopup": "dialog", "aria-expanded": String(isOpen.value),
          onClick: () => setOpen(true),
        }, [props.triggerLabel,
          props.shortcut ? h("span", { "aria-hidden": "true" }, " ⌘K") : null]) : null,
        h("dialog", {
          ref: dialogRef, class: commandClassName(),
          "aria-labelledby": `${baseId}-title`,
          onCancel: (event: Event) => { event.preventDefault(); setOpen(false); },
          onClick: (event: MouseEvent) => {
            if (event.target === dialogRef.value) setOpen(false);
          },
        }, [h("div", { class: "wc-command__body" }, [
          h("p", { id: `${baseId}-title`, class: "wc-command__title" }, props.title),
          h("input", {
            ref: inputRef, class: "wc-command__input", type: "text",
            role: "combobox", "aria-expanded": String(isOpen.value),
            "aria-controls": `${baseId}-listbox`, "aria-autocomplete": "list",
            "aria-label": props.placeholder,
            "aria-activedescendant": highlighted.value >= 0
              ? `${baseId}-item-${highlighted.value}` : undefined,
            placeholder: props.placeholder, value: query.value, autocomplete: "off",
            onInput: (event: Event) => {
              query.value = (event.target as HTMLInputElement).value;
              highlighted.value = commandNextIndex(
                filterCommandItems(props.items, query.value), -1, "ArrowDown");
            },
            onKeydown: (event: KeyboardEvent) => {
              if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
                event.preventDefault();
                highlighted.value = commandNextIndex(
                  filtered.value, highlighted.value, event.key);
              } else if (event.key === "Enter") {
                event.preventDefault(); choose(filtered.value[highlighted.value]);
              } else if (event.key === "Escape") {
                event.preventDefault(); setOpen(false);
              }
            },
          }),
          h("ul", {
            id: `${baseId}-listbox`, role: "listbox", "aria-label": props.title,
            class: "wc-command__listbox",
          }, filtered.value.length === 0
            ? [h("li", { class: "wc-command__empty", role: "presentation" }, props.emptyText)]
            : commandGroups(filtered.value).map((group) => h("li", {
              key: group.group ?? "commands",
              role: group.group ? "group" : "presentation",
              "aria-label": group.group,
            }, [
              group.group
                ? h("div", { class: "wc-command__group-label", "aria-hidden": "true" }, group.group)
                : null,
              ...group.items.map((item) => {
                const i = filtered.value.indexOf(item);
                return h("div", {
                  key: item.id, id: `${baseId}-item-${i}`, role: "option",
                  "aria-selected": String(i === highlighted.value),
                  "aria-disabled": item.disabled || undefined,
                  "data-highlighted": i === highlighted.value || undefined,
                  class: commandItemClassName(),
                  onMousedown: (event: MouseEvent) => {
                    event.preventDefault(); choose(item);
                  },
                  onMouseenter: () => { if (!item.disabled) highlighted.value = i; },
                }, [
                  h("span", { class: "wc-command__item-text" }, [
                    h("span", null, item.label),
                    item.description
                      ? h("span", { class: "wc-command__item-description" }, item.description)
                      : null,
                  ]),
                  item.shortcut
                    ? h("span", { class: "wc-command__shortcut", "aria-hidden": "true" }, item.shortcut)
                    : null,
                ]);
              }),
            ]))),
          h("p", { class: "wc-command__status", "aria-live": "polite" },
            isOpen.value ? comboboxStatusText(filtered.value.length) : ""),
          h("button", {
            type: "button", class: "wc-command__close", onClick: () => setOpen(false),
          }, "Close"),
        ])]),
      ]);
    };
  },
});

/* --------------------------------- Resizable --------------------------------- */

export const Resizable = /*#__PURE__*/ defineComponent({
  name: "WcResizable",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    panels: { type: Array as PropType<ResizablePanelData[]>, default: () => [] },
    direction: {
      type: String as PropType<ResizableDirection>, default: "horizontal",
      validator: validator(resizableDirections),
    },
    sizes: { type: Array as PropType<number[]>, default: undefined },
    defaultSizes: { type: Array as PropType<number[]>, default: undefined },
    id: { type: String, default: undefined },
  },
  emits: ["update:sizes"],
  setup(props, { attrs, emit, slots }) {
    const internal = ref<number[]>(resizableSizes(props.panels, props.defaultSizes));
    const dragging = ref(-1);
    const rootRef = ref<HTMLElement | null>(null);
    const current = computed(() => resizableSizes(props.panels, props.sizes ?? internal.value));
    const apply = (next: number[]) => {
      if (props.sizes === undefined) internal.value = next;
      emit("update:sizes", next);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const children: ReturnType<typeof h>[] = [];
      props.panels.forEach((panel, i) => {
        children.push(h("section", {
          key: panel.id, "aria-label": panel.label, class: resizablePanelClassName(),
          style: `flex-basis:${current.value[i]}%;flex-grow:0;flex-shrink:1`,
        }, slots.panel ? slots.panel({ panel, index: i }) : [
          h("p", { class: "wc-resizable__panel-title" }, panel.label),
          panel.description
            ? h("p", { class: "wc-resizable__panel-description" }, panel.description) : null,
        ]));
        if (i < props.panels.length - 1) {
          children.push(h("div", {
            key: `${panel.id}-handle`, role: "separator", tabindex: 0,
            "aria-orientation": props.direction === "horizontal" ? "vertical" : "horizontal",
            "aria-label": resizableHandleLabel(panel),
            "aria-valuenow": Math.round(current.value[i]),
            "aria-valuemin": panel.minSize ?? 5,
            "aria-valuemax": panel.maxSize ?? 95,
            "aria-valuetext": resizableValueText(panel, current.value[i]),
            "data-dragging": dragging.value === i || undefined,
            class: resizableHandleClassName(),
            onPointerdown: (event: PointerEvent) => {
              const root = rootRef.value;
              if (!root) return;
              event.preventDefault();
              dragging.value = i;
              const rect = root.getBoundingClientRect();
              const total = props.direction === "horizontal" ? rect.width : rect.height;
              const start = props.direction === "horizontal" ? event.clientX : event.clientY;
              const startSizes = current.value;
              const onMove = (moveEvent: PointerEvent) => {
                const pos = props.direction === "horizontal"
                  ? moveEvent.clientX : moveEvent.clientY;
                apply(resizePanels(props.panels, startSizes, i,
                  total > 0 ? ((pos - start) / total) * 100 : 0));
              };
              const onUp = () => {
                dragging.value = -1;
                document.removeEventListener("pointermove", onMove);
                document.removeEventListener("pointerup", onUp);
              };
              document.addEventListener("pointermove", onMove);
              document.addEventListener("pointerup", onUp);
            },
            onKeydown: (event: KeyboardEvent) => {
              const delta = resizableKeyboardDelta(event.key, props.direction);
              if (delta === null) return;
              event.preventDefault();
              apply(resizePanels(props.panels, current.value, i,
                delta === "min" ? -100 : delta === "max" ? 100 : delta));
            },
          }));
        }
      });
      return h("div", {
        ...rest, ref: rootRef, id: props.id, role: "group", "aria-label": props.label,
        "data-direction": props.direction,
        class: resizableClassName(props.direction, attrClass(attrs)),
      }, children);
    };
  },
});
export const ResizablePanelGroup = Resizable;
