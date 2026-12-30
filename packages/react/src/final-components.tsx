import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent, HTMLAttributes, ReactNode } from "react";
import {
  chartBarPercent, chartClassName, chartMaxValue, chartSummaryText,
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

const useBaseId = (id: string | undefined, prefix: string) => {
  const generated = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return id ?? `${prefix}-${generated}`;
};

/* ---------------------------------- Chart ---------------------------------- */

export interface ChartProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  description?: string;
  data: ChartDatum[];
  type?: ChartType;
  unit?: string;
  emptyText?: string;
}
/** Labelled figure: aria-hidden bars plus a full data table alternative. */
export const Chart = forwardRef<HTMLElement, ChartProps>(function Chart(
  { title, description, data, type = "bar", unit, emptyText = "No data to chart.",
    id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "sb-chart");
  const max = chartMaxValue(data);
  return (
    <figure {...props} ref={ref} id={id} aria-labelledby={`${baseId}-title`}
      aria-describedby={description ? `${baseId}-description` : undefined}
      data-type={type} className={chartClassName(type, className)}>
      <figcaption id={`${baseId}-title`} className="sb-chart__title">{title}</figcaption>
      {description
        ? <p id={`${baseId}-description`} className="sb-chart__description">{description}</p>
        : null}
      <p className="sb-chart__summary">{chartSummaryText(data, unit)}</p>
      {data.length ? (
        <>
          <div className="sb-chart__visual" aria-hidden="true">
            {data.map((datum) => (
              <div key={datum.label} className="sb-chart__bar-row">
                <span className="sb-chart__bar-label">{datum.label}</span>
                <span className="sb-chart__bar-track">
                  <span className="sb-chart__bar" style={type === "column"
                    ? { height: `${chartBarPercent(datum.value, max)}%` }
                    : { width: `${chartBarPercent(datum.value, max)}%` }} />
                </span>
                <span className="sb-chart__bar-value">
                  {datum.value}{unit ? ` ${unit}` : ""}
                </span>
              </div>
            ))}
          </div>
          <div className="sb-chart__table-wrap" role="region" tabIndex={0} aria-label={`${title} data table`}>
            <table className="sb-chart__table">
              <caption>{title} data{unit ? ` (${unit})` : ""}</caption>
              <thead><tr>
                <th scope="col">Label</th>
                <th scope="col">Value{unit ? ` (${unit})` : ""}</th>
                {data.some((d) => d.description) ? <th scope="col">Notes</th> : null}
              </tr></thead>
              <tbody>
                {data.map((datum) => (
                  <tr key={datum.label}>
                    <th scope="row">{datum.label}</th>
                    <td>{datum.value}</td>
                    {data.some((d) => d.description)
                      ? <td>{datum.description ?? ""}</td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : <p className="sb-chart__empty">{emptyText}</p>}
    </figure>
  );
});

/* -------------------------------- CodeBlock -------------------------------- */

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onCopy"> {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  onCopy?: (code: string) => void;
}
/** pre/code with language label and an announced copy button. */
export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  { code, language = "text", title, showLineNumbers, copyable = true, onCopy,
    id, className, ...props }, ref,
) {
  const [status, setStatus] = useState("");
  const lines = codeBlockLines(code);
  const copy = async () => {
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(code);
      setStatus("Copied to clipboard.");
      onCopy?.(code);
    } catch {
      setStatus("Copy failed — select the code and copy it manually.");
    }
  };
  return (
    <figure {...props} ref={ref} id={id} data-language={language}
      className={codeBlockClassName(className)}>
      <div className="sb-code-block__header">
        {title ? <span className="sb-code-block__title">{title}</span> : null}
        <span className="sb-code-block__language">{codeBlockLanguageLabel(language)}</span>
        {copyable ? (
          <button type="button" className="sb-code-block__copy"
            aria-label={codeBlockCopyLabel(title, language)}
            onClick={() => void copy()}>Copy</button>
        ) : null}
      </div>
      <pre className="sb-code-block__pre" tabIndex={0} role="region"
        aria-label={title ?? `${codeBlockLanguageLabel(language)} code`}>
        <code className={`sb-code-block__code language-${language}`}>
          {showLineNumbers ? lines.map((line, i) => (
            <span key={i} className="sb-code-block__line">
              <span className="sb-code-block__line-number" aria-hidden="true">{i + 1}</span>
              {line || " "}
            </span>
          )) : code}
        </code>
      </pre>
      <p className={status ? "sb-code-block__status" : "sb-code-block__status sb-code-block__status--empty"}
        aria-live="polite">{status}</p>
    </figure>
  );
});

/* -------------------------------- DataTable -------------------------------- */

export interface DataTableProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  label: string;
  columns: DataTableColumn[];
  rows: DataTableRow[];
  sort?: DataTableSort;
  defaultSort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  selectable?: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  searchable?: boolean;
  filterLabel?: string;
  pageSize?: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  emptyText?: string;
}
/** Native table: aria-sort headers, checkbox selection, filter, pagination. */
export const DataTable = forwardRef<HTMLDivElement, DataTableProps>(function DataTable(
  { label, columns, rows, sort, defaultSort, onSortChange, selectable,
    selectedIds, defaultSelectedIds = [], onSelectionChange, searchable,
    filterLabel = "Filter rows", pageSize, page, defaultPage = 1, onPageChange,
    emptyText = "No rows match.", id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "sb-data-table");
  const [internalSort, setInternalSort] = useState<DataTableSort | undefined>(defaultSort);
  const currentSort = sort ?? internalSort;
  const [internalSelected, setInternalSelected] = useState<string[]>(defaultSelectedIds);
  const selected = selectedIds ?? internalSelected;
  const [query, setQuery] = useState("");
  const [internalPage, setInternalPage] = useState(defaultPage);
  const filtered = useMemo(
    () => sortDataTableRows(filterDataTableRows(rows, query), currentSort),
    [rows, query, currentSort]);
  const totalPages = pageSize ? dataTablePageCount(filtered.length, pageSize) : 1;
  const currentPage = Math.min(page ?? internalPage, totalPages);
  const visible = pageSize ? dataTablePageRows(filtered, currentPage, pageSize) : filtered;
  const visibleSelected = visible.filter((row) => selected.includes(row.id)).length;

  const setSort = (key: string) => {
    const next = dataTableNextSort(currentSort, key);
    if (sort === undefined) setInternalSort(next);
    onSortChange?.(next);
  };
  const setSelected = (next: string[]) => {
    if (selectedIds === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };
  const setPage = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    if (page === undefined) setInternalPage(clamped);
    onPageChange?.(clamped);
  };
  const rowName = (row: DataTableRow) =>
    String(row.cells[columns[0]?.key] ?? row.id);
  return (
    <div {...props} ref={ref} id={id} className={dataTableClassName(className)}>
      <div className="sb-data-table__toolbar">
        {searchable ? (
          <label className="sb-data-table__filter-label" htmlFor={`${baseId}-filter`}>
            {filterLabel}
            <input id={`${baseId}-filter`} className="sb-data-table__filter"
              type="search" value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </label>
        ) : null}
        <p className="sb-data-table__status" aria-live="polite">
          {dataTableStatusText(visible.length, filtered.length, selected.length)}
        </p>
      </div>
      <div className="sb-data-table__wrap" role="region" tabIndex={0} aria-label={label}>
        <table className="sb-data-table__table">
          <caption className="sb-data-table__caption">{label}</caption>
          <thead><tr>
            {selectable ? (
              <th scope="col" className="sb-data-table__head">
                <input type="checkbox" className="sb-data-table__checkbox"
                  aria-label="Select all rows on this page"
                  checked={visible.length > 0 && visibleSelected === visible.length}
                  ref={(el) => {
                    if (el) el.indeterminate = visibleSelected > 0
                      && visibleSelected < visible.length;
                  }}
                  onChange={(event) => setSelected(event.target.checked
                    ? [...new Set([...selected, ...visible.map((r) => r.id)])]
                    : selected.filter((s) => !visible.some((r) => r.id === s)))} />
              </th>
            ) : null}
            {columns.map((column) => (
              <th key={column.key} scope="col" className="sb-data-table__head"
                data-align={column.align}
                aria-sort={currentSort?.key === column.key
                  ? currentSort.direction : undefined}>
                {column.sortable ? (
                  <button type="button" className="sb-data-table__sort"
                    aria-label={`Sort by ${column.label}`}
                    onClick={() => setSort(column.key)}>
                    {column.label}
                    <span aria-hidden="true">
                      {currentSort?.key === column.key
                        ? currentSort.direction === "ascending" ? " ↑" : " ↓" : " ↕"}
                    </span>
                  </button>
                ) : column.label}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {visible.length ? visible.map((row) => {
              const isSelected = selected.includes(row.id);
              return (
                <tr key={row.id} className="sb-data-table__row"
                  data-selected={isSelected || undefined}>
                  {selectable ? (
                    <td className="sb-data-table__cell">
                      <input type="checkbox" className="sb-data-table__checkbox"
                        aria-label={`Select row ${rowName(row)}`}
                        checked={isSelected}
                        onChange={() => setSelected(
                          toggleDataTableSelection(selected, row.id))} />
                      {isSelected
                        ? <span className="sb-data-table__selected-cue"> Selected</span>
                        : null}
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td key={column.key} className="sb-data-table__cell"
                      data-align={column.align}>{row.cells[column.key] ?? ""}</td>
                  ))}
                </tr>
              );
            }) : (
              <tr><td className="sb-data-table__empty"
                colSpan={columns.length + (selectable ? 1 : 0)}>{emptyText}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {pageSize && totalPages > 1 ? (
        <nav className="sb-data-table__pagination" aria-label={`${label} pagination`}>
          <button type="button" className="sb-data-table__page-button"
            disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
            Previous
          </button>
          <span aria-live="polite">Page {currentPage} of {totalPages}</span>
          <button type="button" className="sb-data-table__page-button"
            disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
});

/* -------------------------------- DatePicker ------------------------------- */

export interface DatePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  disabledDates?: string[];
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  locale?: string;
  weekStartsOn?: 0 | 1;
}
/** Native date input plus a Calendar popover enhancement. */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  { label, value, defaultValue, onValueChange, min, max, disabledDates,
    description, error, required, disabled, name, locale = "en", weekStartsOn = 1,
    id, className, ...props }, ref,
) {
  const baseId = useBaseId(id, "sb-date-picker");
  const inputId = `${baseId}-input`;
  const panelId = `${baseId}-panel`;
  const [internal, setInternal] = useState(defaultValue ?? "");
  const current = value ?? internal;
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const shownError = error ?? datePickerError(current, { min, max, disabledDates });
  const describedBy = [description ? `${baseId}-description` : null,
    shownError ? `${baseId}-error` : null].filter(Boolean).join(" ") || undefined;
  const setValue = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: globalThis.KeyboardEvent) => {
      // Only steal Escape/focus when the user is actually in this picker.
      if (event.key === "Escape" && rootRef.current?.contains(document.activeElement)) {
        setOpen(false); toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);
  return (
    <div {...props} ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
      }} id={id} data-state={open ? "open" : "closed"}
      data-disabled={disabled || undefined} data-invalid={shownError ? true : undefined}
      className={datePickerClassName(className)}>
      <label className="sb-date-picker__label" htmlFor={inputId}>
        {label}{required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {description
        ? <p className="sb-date-picker__description" id={`${baseId}-description`}>{description}</p>
        : null}
      <div className="sb-date-picker__control">
        <input id={inputId} className="sb-date-picker__input" type="date"
          name={name} value={current} min={min} max={max}
          required={required} disabled={disabled}
          aria-describedby={describedBy} aria-invalid={shownError ? true : undefined}
          aria-required={required || undefined}
          onChange={(event) => setValue(event.target.value)} />
        <button type="button" ref={toggleRef} className="sb-date-picker__toggle"
          aria-haspopup="dialog" aria-expanded={open} aria-controls={panelId}
          aria-label={`${open ? "Close" : "Open"} calendar for ${label}`} disabled={disabled}
          onClick={() => setOpen(!open)}>
          Calendar
        </button>
      </div>
      <div id={panelId} role="dialog" aria-label={`${label} calendar`}
        hidden={!open || undefined} className="sb-date-picker__panel">
        {open ? (
          <Calendar label={label} value={current || undefined}
            onValueChange={(next) => { setValue(next); setOpen(false); toggleRef.current?.focus(); }}
            min={min} max={max} disabledDates={disabledDates}
            locale={locale} weekStartsOn={weekStartsOn} disabled={disabled} />
        ) : null}
      </div>
      <p className="sb-date-picker__value" aria-live="polite">
        {datePickerValueText(current, locale)}
      </p>
      {shownError ? (
        <p className="sb-date-picker__error" id={`${baseId}-error`} role="alert">
          {shownError}
        </p>
      ) : null}
    </div>
  );
});

/* ------------------------------- Questionnaire ------------------------------ */

export interface QuestionnaireProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "title"> {
  title: string;
  questions: QuestionnaireQuestion[];
  answers?: QuestionnaireAnswers;
  defaultAnswers?: QuestionnaireAnswers;
  onAnswersChange?: (answers: QuestionnaireAnswers) => void;
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  onSubmit?: (answers: QuestionnaireAnswers) => void;
  submitLabel?: string;
  emptyText?: string;
}
/** Stepped questions: fieldset/legend per step with progress text + bar. */
export const Questionnaire = forwardRef<HTMLFormElement, QuestionnaireProps>(
  function Questionnaire(
    { title, questions, answers, defaultAnswers = {}, onAnswersChange, step,
      defaultStep = 0, onStepChange, onSubmit, submitLabel = "Submit answers",
      emptyText = "No questions yet.", id, className, ...props }, ref,
  ) {
    const baseId = useBaseId(id, "sb-questionnaire");
    const [internalAnswers, setInternalAnswers] =
      useState<QuestionnaireAnswers>(defaultAnswers);
    const currentAnswers = answers ?? internalAnswers;
    const [internalStep, setInternalStep] = useState(defaultStep);
    const currentStep = clampQuestionnaireStep(step ?? internalStep, questions.length);
    const [error, setError] = useState<string | null>(null);
    const fieldsetRef = useRef<HTMLFieldSetElement | null>(null);
    const firstStepRef = useRef(true);
    const question = questions[currentStep];
    const describedBy = [
      question?.description ? `${baseId}-description` : null,
      error ? `${baseId}-error` : null,
    ].filter(Boolean).join(" ") || undefined;
    // A new step replaces the question under the user's focus: move focus to
    // the fieldset so the new legend is announced (not on first mount).
    useEffect(() => {
      if (firstStepRef.current) { firstStepRef.current = false; return; }
      fieldsetRef.current?.focus();
    }, [currentStep]);
    const progress = questionnaireProgress(questions, currentAnswers);
    const setAnswers = (next: QuestionnaireAnswers) => {
      if (answers === undefined) setInternalAnswers(next);
      onAnswersChange?.(next);
      setError(null);
    };
    const setStep = (next: number) => {
      const clamped = clampQuestionnaireStep(next, questions.length);
      if (step === undefined) setInternalStep(clamped);
      onStepChange?.(clamped);
      setError(null);
    };
    const advance = () => {
      if (!question) return;
      const problem = questionnaireQuestionError(question, currentAnswers);
      if (problem) {
        setError(problem);
        fieldsetRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
        return;
      }
      if (currentStep >= questions.length - 1) onSubmit?.(currentAnswers);
      else setStep(currentStep + 1);
    };
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      advance();
    };
    return (
      <form {...props} ref={ref} id={id} noValidate onSubmit={handleSubmit}
        aria-labelledby={`${baseId}-title`} className={questionnaireClassName(className)}>
        <h2 id={`${baseId}-title`} className="sb-questionnaire__title">{title}</h2>
        {question ? (
          <>
            <p className="sb-questionnaire__progress-text" aria-live="polite">
              {questionnaireStepText(currentStep, questions.length)} ·{" "}
              {progress.answered} of {progress.total} answered
            </p>
            <div className="sb-questionnaire__progress" role="progressbar"
              aria-label={`${title} progress`} aria-valuemin={0} aria-valuemax={100}
              aria-valuenow={progress.percent}
              aria-valuetext={`${progress.answered} of ${progress.total} answered`}>
              <span className="sb-questionnaire__progress-bar"
                style={{ transform: `scaleX(${progress.percent / 100})` }} />
            </div>
            <fieldset ref={fieldsetRef} tabIndex={-1} className="sb-questionnaire__fieldset"
              aria-describedby={describedBy}>
              <legend className="sb-questionnaire__legend">
                {question.label}
                {question.required ? <span aria-hidden="true"> *</span> : null}
              </legend>
              {question.description ? (
                <p id={`${baseId}-description`} className="sb-questionnaire__description">{question.description}</p>
              ) : null}
              {question.type === "text" ? (
                <textarea className="sb-questionnaire__text"
                  aria-label={question.label} rows={3}
                  required={question.required || undefined}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={describedBy}
                  placeholder={question.placeholder}
                  value={typeof currentAnswers[question.id] === "string"
                    ? currentAnswers[question.id] as string : ""}
                  onChange={(event) => setAnswers(
                    { ...currentAnswers, [question.id]: event.target.value })} />
              ) : (
                <div className="sb-questionnaire__options">
                  {(question.options ?? []).map((option) => {
                    const checked = question.type === "multiple"
                      ? Array.isArray(currentAnswers[question.id])
                        && (currentAnswers[question.id] as string[]).includes(option.value)
                      : currentAnswers[question.id] === option.value;
                    return (
                      <label key={option.value} className="sb-questionnaire__option">
                        <input type={question.type === "multiple" ? "checkbox" : "radio"}
                          name={`${baseId}-${question.id}`} value={option.value}
                          checked={checked}
                          required={question.required || undefined}
                          aria-invalid={error ? true : undefined}
                          aria-describedby={[
                            option.description
                              ? `${baseId}-${question.id}-${option.value}-description` : null,
                            describedBy,
                          ].filter(Boolean).join(" ") || undefined}
                          onChange={() => setAnswers(question.type === "multiple"
                            ? toggleQuestionnaireOption(currentAnswers, question.id, option.value)
                            : { ...currentAnswers, [question.id]: option.value })} />
                        <span className="sb-questionnaire__option-text">
                          <span>{option.label}</span>
                          {option.description ? (
                            <span id={`${baseId}-${question.id}-${option.value}-description`}
                              className="sb-questionnaire__option-description" aria-hidden="true">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
            {error ? (
              <p className="sb-questionnaire__error" id={`${baseId}-error`} role="alert">
                {error}
              </p>
            ) : null}
            <div className="sb-questionnaire__nav">
              <button type="button" className="sb-questionnaire__button"
                disabled={currentStep === 0} onClick={() => setStep(currentStep - 1)}>
                Back
              </button>
              <button type="submit"
                className="sb-questionnaire__button sb-questionnaire__button--primary">
                {currentStep >= questions.length - 1 ? submitLabel : "Next"}
              </button>
            </div>
          </>
        ) : <p className="sb-questionnaire__empty">{emptyText}</p>}
      </form>
    );
  });

/* --------------------------------- Sidebar --------------------------------- */

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onSelect"> {
  label: string;
  title?: string;
  groups: SidebarGroup[];
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
  onSelect?: (item: SidebarItem) => void;
  footer?: ReactNode;
  children?: ReactNode;
}
/** Nav landmark with grouped links/buttons, current page, collapse toggle. */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { label, title, groups, collapsed, defaultCollapsed = false, onCollapsedChange,
    collapsible = true, onSelect, footer, id, className, children, ...props }, ref,
) {
  const [internal, setInternal] = useState(defaultCollapsed);
  const baseId = useBaseId(id, "sb-sidebar");
  const isCollapsed = collapsed ?? internal;
  const setCollapsed = (next: boolean) => {
    if (collapsed === undefined) setInternal(next);
    onCollapsedChange?.(next);
  };
  return (
    <nav {...props} ref={ref} id={id} aria-label={label}
      data-collapsed={isCollapsed || undefined}
      className={sidebarClassName(isCollapsed, className)}>
      <div className="sb-sidebar__header">
        {title ? <p className="sb-sidebar__title">{title}</p> : null}
        {collapsible ? (
          <button type="button" className="sb-sidebar__toggle"
            aria-expanded={!isCollapsed}
            aria-label={sidebarToggleLabel(isCollapsed, label)}
            onClick={() => setCollapsed(!isCollapsed)}>
            <span aria-hidden="true">{isCollapsed ? "»" : "«"}</span>
          </button>
        ) : null}
      </div>
      {groups.map((group) => (
        <div key={group.id} className="sb-sidebar__group">
          {group.label
            ? <p id={`${baseId}-${group.id}-label`} className="sb-sidebar__group-label">{group.label}</p> : null}
          <ul className="sb-sidebar__list"
            aria-labelledby={group.label ? `${baseId}-${group.id}-label` : undefined}>
            {group.items.map((item) => (
              <li key={item.id}>
                {item.href && !item.disabled ? (
                  <a className="sb-sidebar__item" href={safeHref(item.href)}
                    aria-current={item.current ? "page" : undefined}
                    aria-label={isCollapsed ? sidebarItemLabel(item, true) : undefined}
                    title={isCollapsed ? sidebarItemLabel(item, true) : undefined}
                    onClick={() => onSelect?.(item)}>
                    {item.icon ? (
                      <span className="sb-sidebar__item-icon">
                        <Icon {...(typeof item.icon === "string"
                          ? { name: item.icon } : { definition: item.icon })} size="md" />
                      </span>
                    ) : (
                      <span className="sb-sidebar__item-initial" aria-hidden="true">{sidebarItemInitial(item)}</span>
                    )}
                    <span className="sb-sidebar__item-label">{item.label}</span>
                    {item.current
                      ? <span className="sb-sidebar__current-cue">Current</span> : null}
                    {item.badge
                      ? <span className="sb-sidebar__badge">{item.badge}</span> : null}
                  </a>
                ) : (
                  <button type="button" className="sb-sidebar__item"
                    disabled={item.disabled}
                    aria-current={item.current ? "page" : undefined}
                    aria-label={isCollapsed ? sidebarItemLabel(item, true) : undefined}
                    title={isCollapsed ? sidebarItemLabel(item, true) : undefined}
                    onClick={() => onSelect?.(item)}>
                    {item.icon ? (
                      <span className="sb-sidebar__item-icon">
                        <Icon {...(typeof item.icon === "string"
                          ? { name: item.icon } : { definition: item.icon })} size="md" />
                      </span>
                    ) : (
                      <span className="sb-sidebar__item-initial" aria-hidden="true">{sidebarItemInitial(item)}</span>
                    )}
                    <span className="sb-sidebar__item-label">{item.label}</span>
                    {item.current
                      ? <span className="sb-sidebar__current-cue">Current</span> : null}
                    {item.badge
                      ? <span className="sb-sidebar__badge">{item.badge}</span> : null}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {children}
      {footer ? <div className="sb-sidebar__footer">{footer}</div> : null}
    </nav>
  );
});
