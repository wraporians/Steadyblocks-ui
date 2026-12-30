import { computed, defineComponent, h, ref, useId } from "vue";
import type { PropType } from "vue";
import {
  chartBarPercent, chartClassName, chartMaxValue, chartSummaryText, chartTypes,
  clampQuestionnaireStep, codeBlockClassName, codeBlockCopyLabel,
  codeBlockLanguageLabel, codeBlockLines, dataTableClassName,
  dataTableNextSort, dataTablePageCount, dataTablePageRows,
  dataTableStatusText, datePickerClassName, datePickerError,
  datePickerValueText, filterDataTableRows, questionnaireClassName,
  questionnaireProgress, questionnaireQuestionError, questionnaireStepText,
  sidebarClassName, sidebarItemInitial, sidebarItemLabel, sidebarToggleLabel, sortDataTableRows,
  toggleDataTableSelection, toggleQuestionnaireOption,
  safeHref,
} from "@steadyblocks/core";
import type {
  ChartDatum, ChartType, DataTableColumn, DataTableRow, DataTableSort,
  QuestionnaireAnswers, QuestionnaireQuestion, SidebarGroup, SidebarItem,
} from "@steadyblocks/core";
import { Calendar } from "./advanced-inputs.js";
import { Icon } from "./icon.js";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ---------------------------------- Chart ---------------------------------- */

export const Chart = defineComponent({
  name: "SbChart",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    data: { type: Array as PropType<ChartDatum[]>, default: () => [] },
    type: { type: String as PropType<ChartType>, default: "bar", validator: validator(chartTypes) },
    unit: { type: String, default: undefined },
    emptyText: { type: String, default: "No data to chart." },
    id: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `sb-chart-${generated}`;
      const max = chartMaxValue(props.data);
      const hasNotes = props.data.some((d) => d.description);
      return h("figure", {
        ...rest, id: props.id, "aria-labelledby": `${baseId}-title`,
        "aria-describedby": props.description ? `${baseId}-description` : undefined,
        "data-type": props.type, class: chartClassName(props.type, attrClass(attrs)),
      }, [
        h("figcaption", { id: `${baseId}-title`, class: "sb-chart__title" }, props.title),
        props.description
          ? h("p", { id: `${baseId}-description`, class: "sb-chart__description" }, props.description)
          : null,
        h("p", { class: "sb-chart__summary" }, chartSummaryText(props.data, props.unit)),
        props.data.length ? h("div", { class: "sb-chart__visual", "aria-hidden": "true" },
          props.data.map((datum) => h("div", { key: datum.label, class: "sb-chart__bar-row" }, [
            h("span", { class: "sb-chart__bar-label" }, datum.label),
            h("span", { class: "sb-chart__bar-track" }, [h("span", {
              class: "sb-chart__bar",
              style: props.type === "column"
                ? { height: `${chartBarPercent(datum.value, max)}%` }
                : { width: `${chartBarPercent(datum.value, max)}%` },
            })]),
            h("span", { class: "sb-chart__bar-value" },
              `${datum.value}${props.unit ? ` ${props.unit}` : ""}`),
          ]))) : null,
        props.data.length ? h("div", { class: "sb-chart__table-wrap" }, [
          h("table", { class: "sb-chart__table" }, [
            h("caption", null, `${props.title} data${props.unit ? ` (${props.unit})` : ""}`),
            h("thead", null, [h("tr", null, [
              h("th", { scope: "col" }, "Label"),
              h("th", { scope: "col" }, `Value${props.unit ? ` (${props.unit})` : ""}`),
              hasNotes ? h("th", { scope: "col" }, "Notes") : null,
            ])]),
            h("tbody", null, props.data.map((datum) => h("tr", { key: datum.label }, [
              h("th", { scope: "row" }, datum.label),
              h("td", null, String(datum.value)),
              hasNotes ? h("td", null, datum.description ?? "") : null,
            ]))),
          ]),
        ]) : h("p", { class: "sb-chart__empty" }, props.emptyText),
      ]);
    };
  },
});

/* -------------------------------- CodeBlock -------------------------------- */

export const CodeBlock = defineComponent({
  name: "SbCodeBlock",
  inheritAttrs: false,
  props: {
    code: { type: String, required: true },
    language: { type: String, default: "text" },
    title: { type: String, default: undefined },
    showLineNumbers: { type: Boolean, default: false },
    copyable: { type: Boolean, default: true },
    id: { type: String, default: undefined },
  },
  emits: ["copy"],
  setup(props, { attrs, emit }) {
    const status = ref("");
    const copy = async () => {
      try {
        if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
          throw new Error("clipboard unavailable");
        }
        await navigator.clipboard.writeText(props.code);
        status.value = "Copied to clipboard.";
        emit("copy", props.code);
      } catch {
        status.value = "Copy failed — select the code and copy it manually.";
      }
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      return h("figure", {
        ...rest, id: props.id, "data-language": props.language,
        class: codeBlockClassName(attrClass(attrs)),
      }, [
        h("div", { class: "sb-code-block__header" }, [
          props.title ? h("span", { class: "sb-code-block__title" }, props.title) : null,
          h("span", { class: "sb-code-block__language" },
            codeBlockLanguageLabel(props.language)),
          props.copyable ? h("button", {
            type: "button", class: "sb-code-block__copy",
            "aria-label": codeBlockCopyLabel(props.title, props.language),
            onClick: () => void copy(),
          }, "Copy") : null,
        ]),
        h("pre", {
          class: "sb-code-block__pre", tabindex: 0,
          "aria-label": props.title ?? `${codeBlockLanguageLabel(props.language)} code`,
        }, [h("code", { class: `sb-code-block__code language-${props.language}` },
          props.showLineNumbers
            ? codeBlockLines(props.code).map((line, i) =>
              h("span", { key: i, class: "sb-code-block__line" }, [
                h("span", { class: "sb-code-block__line-number", "aria-hidden": "true" },
                  String(i + 1)),
                line || " ",
              ]))
            : props.code)]),
        status.value
          ? h("p", { class: "sb-code-block__status", "aria-live": "polite" }, status.value)
          : null,
      ]);
    };
  },
});

/* -------------------------------- DataTable -------------------------------- */

export const DataTable = defineComponent({
  name: "SbDataTable",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    columns: { type: Array as PropType<DataTableColumn[]>, default: () => [] },
    rows: { type: Array as PropType<DataTableRow[]>, default: () => [] },
    sort: { type: Object as PropType<DataTableSort>, default: undefined },
    defaultSort: { type: Object as PropType<DataTableSort>, default: undefined },
    selectable: { type: Boolean, default: false },
    selectedIds: { type: Array as PropType<string[]>, default: undefined },
    defaultSelectedIds: { type: Array as PropType<string[]>, default: () => [] },
    searchable: { type: Boolean, default: false },
    filterLabel: { type: String, default: "Filter rows" },
    pageSize: { type: Number, default: undefined },
    page: { type: Number, default: undefined },
    defaultPage: { type: Number, default: 1 },
    emptyText: { type: String, default: "No rows match." },
    id: { type: String, default: undefined },
  },
  emits: ["update:sort", "update:selectedIds", "update:page"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internalSort = ref<DataTableSort | undefined>(props.defaultSort);
    const currentSort = computed(() => props.sort ?? internalSort.value);
    const internalSelected = ref<string[]>([...props.defaultSelectedIds]);
    const selected = computed(() => props.selectedIds ?? internalSelected.value);
    const query = ref("");
    const internalPage = ref(props.defaultPage);
    const filtered = computed(() =>
      sortDataTableRows(filterDataTableRows(props.rows, query.value), currentSort.value));
    const totalPages = computed(() => props.pageSize
      ? dataTablePageCount(filtered.value.length, props.pageSize) : 1);
    const currentPage = computed(() =>
      Math.min(props.page ?? internalPage.value, totalPages.value));
    const visible = computed(() => props.pageSize
      ? dataTablePageRows(filtered.value, currentPage.value, props.pageSize)
      : filtered.value);
    const setSort = (key: string) => {
      const next = dataTableNextSort(currentSort.value, key);
      if (props.sort === undefined) internalSort.value = next;
      emit("update:sort", next);
    };
    const setSelected = (next: string[]) => {
      if (props.selectedIds === undefined) internalSelected.value = next;
      emit("update:selectedIds", next);
    };
    const setPage = (next: number) => {
      const clamped = Math.min(Math.max(1, next), totalPages.value);
      if (props.page === undefined) internalPage.value = clamped;
      emit("update:page", clamped);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `sb-data-table-${generated}`;
      const visibleSelected = visible.value
        .filter((row) => selected.value.includes(row.id)).length;
      const rowName = (row: DataTableRow) =>
        String(row.cells[props.columns[0]?.key] ?? row.id);
      return h("div", {
        ...rest, id: props.id, class: dataTableClassName(attrClass(attrs)),
      }, [
        h("div", { class: "sb-data-table__toolbar" }, [
          props.searchable ? h("label", {
            class: "sb-data-table__filter-label", for: `${baseId}-filter`,
          }, [props.filterLabel, h("input", {
            id: `${baseId}-filter`, class: "sb-data-table__filter", type: "search",
            value: query.value,
            onInput: (event: Event) => {
              query.value = (event.target as HTMLInputElement).value;
              setPage(1);
            },
          })]) : null,
          h("p", { class: "sb-data-table__status", "aria-live": "polite" },
            dataTableStatusText(visible.value.length, filtered.value.length,
              selected.value.length)),
        ]),
        h("div", { class: "sb-data-table__wrap" }, [
          h("table", { class: "sb-data-table__table" }, [
            h("caption", { class: "sb-data-table__caption" }, props.label),
            h("thead", null, [h("tr", null, [
              props.selectable ? h("th", { scope: "col", class: "sb-data-table__head" }, [
                h("input", {
                  type: "checkbox", class: "sb-data-table__checkbox",
                  "aria-label": "Select all rows on this page",
                  checked: visible.value.length > 0
                    && visibleSelected === visible.value.length,
                  indeterminate: visibleSelected > 0
                    && visibleSelected < visible.value.length,
                  onChange: (event: Event) => {
                    const checked = (event.target as HTMLInputElement).checked;
                    setSelected(checked
                      ? [...new Set([...selected.value, ...visible.value.map((r) => r.id)])]
                      : selected.value.filter(
                        (s) => !visible.value.some((r) => r.id === s)));
                  },
                }),
              ]) : null,
              ...props.columns.map((column) => h("th", {
                key: column.key, scope: "col", class: "sb-data-table__head",
                "data-align": column.align,
                "aria-sort": currentSort.value?.key === column.key
                  ? currentSort.value.direction : undefined,
              }, column.sortable ? [h("button", {
                type: "button", class: "sb-data-table__sort",
                "aria-label": `Sort by ${column.label}`,
                onClick: () => setSort(column.key),
              }, [column.label, h("span", { "aria-hidden": "true" },
                currentSort.value?.key === column.key
                  ? currentSort.value.direction === "ascending" ? " ↑" : " ↓" : " ↕")])]
                : column.label)),
            ])]),
            h("tbody", null, visible.value.length
              ? visible.value.map((row) => {
                const isSelected = selected.value.includes(row.id);
                return h("tr", {
                  key: row.id, class: "sb-data-table__row",
                  "data-selected": isSelected || undefined,
                }, [
                  props.selectable ? h("td", { class: "sb-data-table__cell" }, [
                    h("input", {
                      type: "checkbox", class: "sb-data-table__checkbox",
                      "aria-label": `Select row ${rowName(row)}`,
                      checked: isSelected,
                      onChange: () => setSelected(
                        toggleDataTableSelection(selected.value, row.id)),
                    }),
                    isSelected
                      ? h("span", { class: "sb-data-table__selected-cue" }, " Selected")
                      : null,
                  ]) : null,
                  ...props.columns.map((column) => h("td", {
                    key: column.key, class: "sb-data-table__cell",
                    "data-align": column.align,
                  }, String(row.cells[column.key] ?? ""))),
                ]);
              })
              : [h("tr", null, [h("td", {
                class: "sb-data-table__empty",
                colspan: props.columns.length + (props.selectable ? 1 : 0),
              }, props.emptyText)])]),
          ]),
        ]),
        props.pageSize && totalPages.value > 1
          ? h("nav", {
            class: "sb-data-table__pagination",
            "aria-label": `${props.label} pagination`,
          }, [
            h("button", {
              type: "button", class: "sb-data-table__page-button",
              disabled: currentPage.value <= 1 || undefined,
              onClick: () => setPage(currentPage.value - 1),
            }, "Previous"),
            h("span", { "aria-live": "polite" },
              `Page ${currentPage.value} of ${totalPages.value}`),
            h("button", {
              type: "button", class: "sb-data-table__page-button",
              disabled: currentPage.value >= totalPages.value || undefined,
              onClick: () => setPage(currentPage.value + 1),
            }, "Next"),
          ]) : null,
      ]);
    };
  },
});

/* -------------------------------- DatePicker ------------------------------- */

export const DatePicker = defineComponent({
  name: "SbDatePicker",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    disabledDates: { type: Array as PropType<string[]>, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    locale: { type: String, default: "en" },
    weekStartsOn: { type: Number as PropType<0 | 1>, default: 1 },
    id: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internal = ref(props.defaultValue ?? "");
    const current = computed(() => props.modelValue ?? internal.value);
    const open = ref(false);
    const toggleRef = ref<HTMLButtonElement | null>(null);
    const setValue = (next: string) => {
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `sb-date-picker-${generated}`;
      const inputId = `${baseId}-input`;
      const panelId = `${baseId}-panel`;
      const shownError = props.error ?? datePickerError(current.value, props);
      const describedBy = [props.description ? `${baseId}-description` : null,
        shownError ? `${baseId}-error` : null].filter(Boolean).join(" ") || undefined;
      return h("div", {
        ...rest, id: props.id, "data-state": open.value ? "open" : "closed",
        "data-disabled": props.disabled || undefined,
        "data-invalid": shownError ? true : undefined,
        class: datePickerClassName(attrClass(attrs)),
        onKeydown: (event: KeyboardEvent) => {
          if (event.key === "Escape" && open.value) {
            open.value = false;
            toggleRef.value?.focus();
          }
        },
      }, [
        h("label", { class: "sb-date-picker__label", for: inputId }, [
          props.label,
          props.required ? h("span", { "aria-hidden": "true" }, " *") : null,
        ]),
        props.description ? h("p", {
          class: "sb-date-picker__description", id: `${baseId}-description`,
        }, props.description) : null,
        h("div", { class: "sb-date-picker__control" }, [
          h("input", {
            id: inputId, class: "sb-date-picker__input", type: "date",
            name: props.name, value: current.value, min: props.min, max: props.max,
            required: props.required || undefined,
            disabled: props.disabled || undefined,
            "aria-describedby": describedBy,
            "aria-invalid": shownError ? "true" : undefined,
            "aria-required": props.required || undefined,
            onInput: (event: Event) =>
              setValue((event.target as HTMLInputElement).value),
          }),
          h("button", {
            type: "button", ref: toggleRef, class: "sb-date-picker__toggle",
            "aria-haspopup": "dialog", "aria-expanded": String(open.value),
            "aria-controls": panelId,
            "aria-label": `Open calendar for ${props.label}`,
            disabled: props.disabled || undefined,
            onClick: () => { open.value = !open.value; },
          }, "Calendar"),
        ]),
        h("div", {
          id: panelId, role: "dialog", "aria-label": `${props.label} calendar`,
          hidden: !open.value || undefined, class: "sb-date-picker__panel",
        }, open.value ? [h(Calendar, {
          label: props.label, modelValue: current.value || undefined,
          "onUpdate:modelValue": (next: string) => {
            setValue(next);
            open.value = false;
            toggleRef.value?.focus();
          },
          min: props.min, max: props.max, disabledDates: props.disabledDates,
          locale: props.locale, weekStartsOn: props.weekStartsOn,
          disabled: props.disabled,
        })] : []),
        h("p", { class: "sb-date-picker__value", "aria-live": "polite" },
          datePickerValueText(current.value, props.locale)),
        shownError ? h("p", {
          class: "sb-date-picker__error", id: `${baseId}-error`, role: "alert",
        }, shownError) : null,
      ]);
    };
  },
});

/* ------------------------------- Questionnaire ------------------------------ */

export const Questionnaire = defineComponent({
  name: "SbQuestionnaire",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    questions: {
      type: Array as PropType<QuestionnaireQuestion[]>, default: () => [],
    },
    answers: { type: Object as PropType<QuestionnaireAnswers>, default: undefined },
    defaultAnswers: {
      type: Object as PropType<QuestionnaireAnswers>, default: () => ({}),
    },
    step: { type: Number, default: undefined },
    defaultStep: { type: Number, default: 0 },
    submitLabel: { type: String, default: "Submit answers" },
    emptyText: { type: String, default: "No questions yet." },
    id: { type: String, default: undefined },
  },
  emits: ["update:answers", "update:step", "submit"],
  setup(props, { attrs, emit }) {
    const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internalAnswers = ref<QuestionnaireAnswers>({ ...props.defaultAnswers });
    const currentAnswers = computed(() => props.answers ?? internalAnswers.value);
    const internalStep = ref(props.defaultStep);
    const currentStep = computed(() =>
      clampQuestionnaireStep(props.step ?? internalStep.value, props.questions.length));
    const error = ref<string | null>(null);
    const setAnswers = (next: QuestionnaireAnswers) => {
      if (props.answers === undefined) internalAnswers.value = next;
      emit("update:answers", next);
      error.value = null;
    };
    const setStep = (next: number) => {
      const clamped = clampQuestionnaireStep(next, props.questions.length);
      if (props.step === undefined) internalStep.value = clamped;
      emit("update:step", clamped);
      error.value = null;
    };
    const advance = () => {
      const question = props.questions[currentStep.value];
      if (!question) return;
      const problem = questionnaireQuestionError(question, currentAnswers.value);
      if (problem) { error.value = problem; return; }
      if (currentStep.value >= props.questions.length - 1) {
        emit("submit", currentAnswers.value);
      } else setStep(currentStep.value + 1);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const baseId = props.id ?? `sb-questionnaire-${generated}`;
      const question = props.questions[currentStep.value];
      const progress = questionnaireProgress(props.questions, currentAnswers.value);
      return h("form", {
        ...rest, id: props.id, novalidate: true,
        "aria-labelledby": `${baseId}-title`,
        class: questionnaireClassName(attrClass(attrs)),
        onSubmit: (event: Event) => { event.preventDefault(); advance(); },
      }, [
        h("h2", { id: `${baseId}-title`, class: "sb-questionnaire__title" }, props.title),
        question ? h("p", {
          class: "sb-questionnaire__progress-text", "aria-live": "polite",
        }, `${questionnaireStepText(currentStep.value, props.questions.length)} · `
          + `${progress.answered} of ${progress.total} answered`) : null,
        question ? h("div", {
          class: "sb-questionnaire__progress", role: "progressbar",
          "aria-label": `${props.title} progress`, "aria-valuemin": 0,
          "aria-valuemax": 100, "aria-valuenow": progress.percent,
          "aria-valuetext": `${progress.answered} of ${progress.total} answered`,
        }, [h("span", {
          class: "sb-questionnaire__progress-bar",
          style: { transform: `scaleX(${progress.percent / 100})` },
        })]) : null,
        question ? h("fieldset", {
          class: "sb-questionnaire__fieldset",
          "aria-describedby": error.value ? `${baseId}-error` : undefined,
        }, [
          h("legend", { class: "sb-questionnaire__legend" }, [
            question.label,
            question.required ? h("span", { "aria-hidden": "true" }, " *") : null,
          ]),
          question.description
            ? h("p", { class: "sb-questionnaire__description" }, question.description)
            : null,
          question.type === "text"
            ? h("textarea", {
              class: "sb-questionnaire__text", "aria-label": question.label, rows: 3,
              placeholder: question.placeholder,
              value: typeof currentAnswers.value[question.id] === "string"
                ? currentAnswers.value[question.id] as string : "",
              onInput: (event: Event) => setAnswers({
                ...currentAnswers.value,
                [question.id]: (event.target as HTMLTextAreaElement).value,
              }),
            })
            : h("div", { class: "sb-questionnaire__options" },
              (question.options ?? []).map((option) => {
                const checked = question.type === "multiple"
                  ? Array.isArray(currentAnswers.value[question.id])
                    && (currentAnswers.value[question.id] as string[])
                      .includes(option.value)
                  : currentAnswers.value[question.id] === option.value;
                return h("label", { key: option.value, class: "sb-questionnaire__option" }, [
                  h("input", {
                    type: question.type === "multiple" ? "checkbox" : "radio",
                    name: `${baseId}-${question.id}`, value: option.value, checked,
                    onChange: () => setAnswers(question.type === "multiple"
                      ? toggleQuestionnaireOption(
                        currentAnswers.value, question.id, option.value)
                      : { ...currentAnswers.value, [question.id]: option.value }),
                  }),
                  h("span", { class: "sb-questionnaire__option-text" }, [
                    h("span", null, option.label),
                    option.description
                      ? h("span", { class: "sb-questionnaire__option-description" },
                        option.description) : null,
                  ]),
                ]);
              })),
        ]) : h("p", { class: "sb-questionnaire__empty" }, props.emptyText),
        error.value ? h("p", {
          class: "sb-questionnaire__error", id: `${baseId}-error`, role: "alert",
        }, error.value) : null,
        question ? h("div", { class: "sb-questionnaire__nav" }, [
          h("button", {
            type: "button", class: "sb-questionnaire__button",
            disabled: currentStep.value === 0 || undefined,
            onClick: () => setStep(currentStep.value - 1),
          }, "Back"),
          h("button", {
            type: "submit",
            class: "sb-questionnaire__button sb-questionnaire__button--primary",
          }, currentStep.value >= props.questions.length - 1
            ? props.submitLabel : "Next"),
        ]) : null,
      ]);
    };
  },
});

/* --------------------------------- Sidebar --------------------------------- */

export const Sidebar = defineComponent({
  name: "SbSidebar",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    title: { type: String, default: undefined },
    groups: { type: Array as PropType<SidebarGroup[]>, default: () => [] },
    collapsed: { type: Boolean, default: undefined },
    defaultCollapsed: { type: Boolean, default: false },
    collapsible: { type: Boolean, default: true },
    id: { type: String, default: undefined },
  },
  emits: ["update:collapsed", "select"],
  setup(props, { attrs, emit, slots }) {
    const internal = ref(props.defaultCollapsed);
    const isCollapsed = computed(() => props.collapsed ?? internal.value);
    const setCollapsed = (next: boolean) => {
      if (props.collapsed === undefined) internal.value = next;
      emit("update:collapsed", next);
    };
    return () => {
      const { class: _class, ...rest } = attrs;
      const itemContent = (item: SidebarItem) => [
        item.icon
          ? h("span", { class: "sb-sidebar__item-icon" }, [
            h(Icon, {
              ...(typeof item.icon === "string"
                ? { name: item.icon } : { definition: item.icon }),
              size: "md",
            }),
          ])
          : h("span", { class: "sb-sidebar__item-initial", "aria-hidden": "true" },
            sidebarItemInitial(item)),
        h("span", { class: "sb-sidebar__item-label" }, item.label),
        item.current
          ? h("span", { class: "sb-sidebar__current-cue" }, "Current") : null,
        item.badge ? h("span", { class: "sb-sidebar__badge" }, item.badge) : null,
      ];
      return h("nav", {
        ...rest, id: props.id, "aria-label": props.label,
        "data-collapsed": isCollapsed.value || undefined,
        class: sidebarClassName(isCollapsed.value, attrClass(attrs)),
      }, [
        h("div", { class: "sb-sidebar__header" }, [
          props.title ? h("p", { class: "sb-sidebar__title" }, props.title) : null,
          props.collapsible ? h("button", {
            type: "button", class: "sb-sidebar__toggle",
            "aria-expanded": String(!isCollapsed.value),
            "aria-label": sidebarToggleLabel(isCollapsed.value, props.label),
            onClick: () => setCollapsed(!isCollapsed.value),
          }, [h("span", { "aria-hidden": "true" }, isCollapsed.value ? "»" : "«")]) : null,
        ]),
        ...props.groups.map((group) => h("div",
          { key: group.id, class: "sb-sidebar__group" }, [
            group.label
              ? h("p", { class: "sb-sidebar__group-label" }, group.label) : null,
            h("ul", { class: "sb-sidebar__list" }, group.items.map((item) =>
              h("li", { key: item.id }, [
                item.href && !item.disabled
                  ? h("a", {
                    class: "sb-sidebar__item", href: safeHref(item.href),
                    "aria-current": item.current ? "page" : undefined,
                    "aria-label": isCollapsed.value
                      ? sidebarItemLabel(item, true) : undefined,
                    title: isCollapsed.value
                      ? sidebarItemLabel(item, true) : undefined,
                    onClick: () => emit("select", item),
                  }, itemContent(item))
                  : h("button", {
                    type: "button", class: "sb-sidebar__item",
                    disabled: item.disabled || undefined,
                    "aria-current": item.current ? "page" : undefined,
                    "aria-label": isCollapsed.value
                      ? sidebarItemLabel(item, true) : undefined,
                    title: isCollapsed.value
                      ? sidebarItemLabel(item, true) : undefined,
                    onClick: () => emit("select", item),
                  }, itemContent(item)),
              ]))),
          ])),
        slots.default?.(),
        slots.footer ? h("div", { class: "sb-sidebar__footer" }, slots.footer()) : null,
      ]);
    };
  },
});
