import { forwardRef, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import {
  chartBarPercent, chartMaxValue, chartSummaryText, clampQuestionnaireStep,
  codeBlockCopyLabel, codeBlockLanguageLabel, dataTableNextSort,
  dataTablePageCount, dataTablePageRows, dataTableStatusText, datePickerError,
  datePickerValueText, filterDataTableRows, questionnaireProgress,
  questionnaireQuestionError, questionnaireStepText, sidebarItemInitial, sidebarItemLabel,
  sidebarToggleLabel, sortDataTableRows, toggleDataTableSelection,
  toggleQuestionnaireOption,
} from "@steadyblocks/core";
import type {
  ChartDatum, ChartType, DataTableColumn, DataTableRow, DataTableSort,
  QuestionnaireAnswers, QuestionnaireQuestion, SidebarGroup, SidebarItem,
} from "@steadyblocks/core";
import { useSteadyblocksTheme } from "./theme.js";
import { Calendar } from "./advanced-inputs.js";
import { Icon } from "./icon.js";
import {
  chartBarColors, finalComponentAccessibilityState, finalComponentCheckedState,
  finalComponentMetrics, sidebarItemColors,
} from "./logic.js";

/**
 * Final components on React Native. No DOM/CSS or ARIA: Chart bars are Views
 * beside a text row per point, CodeBlock copy delegates to the app via
 * onCopy (no clipboard dependency), DataTable is a horizontal ScrollView of
 * row Views, DatePicker is a yyyy-mm-dd TextInput plus the Calendar
 * Pressables, Questionnaire options are radio/checkbox Pressables, and
 * Sidebar items are link/button Pressables. All targets >=44dp.
 */

/* ---------------------------------- Chart ---------------------------------- */

export interface ChartProps extends Omit<ViewProps, "style"> {
  title: string;
  description?: string;
  data: ChartDatum[];
  type?: ChartType;
  unit?: string;
  emptyText?: string;
  style?: StyleProp<ViewStyle>;
}
export const Chart = forwardRef<View, ChartProps>(function Chart(
  { title, description, data, type = "bar", unit, emptyText = "No data to chart.",
    accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const colors = chartBarColors(tokens);
  const max = chartMaxValue(data);
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? title}
      style={[styles.card, {
        backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
      }, style]}>
      <Text accessibilityRole="header" style={[styles.title, { color: tokens.text }]}>
        {title}
      </Text>
      {description ? <Text style={{ color: tokens.muted }}>{description}</Text> : null}
      <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
        {chartSummaryText(data, unit)}
      </Text>
      {data.length ? data.map((datum) => (
        <View key={datum.label} style={styles.stack}>
          <View style={styles.rowBetween}>
            <Text style={[styles.bold, { color: tokens.text }]}>{datum.label}</Text>
            <Text style={{ color: tokens.muted }}>
              {datum.value}{unit ? ` ${unit}` : ""}
            </Text>
          </View>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={[styles.barTrack, {
              backgroundColor: colors.trackColor, borderColor: colors.borderColor,
            }]}>
            <View style={[styles.bar, {
              backgroundColor: colors.barColor,
              width: `${chartBarPercent(datum.value, max)}%`,
            }]} />
          </View>
          {datum.description
            ? <Text style={{ color: tokens.muted }}>{datum.description}</Text> : null}
        </View>
      )) : <Text style={{ color: tokens.muted }}>{emptyText}</Text>}
      {data.length ? (
        <Text style={{ color: tokens.muted }}>
          {type === "column" ? "Column" : "Bar"} chart data:{" "}
          {data.map((d) => `${d.label} ${d.value}${unit ? ` ${unit}` : ""}`).join(", ")}
        </Text>
      ) : null}
    </View>
  );
});

/* -------------------------------- CodeBlock -------------------------------- */

export interface CodeBlockProps extends Omit<ViewProps, "style"> {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  /** The app owns its clipboard on RN; called with the exact code string. */
  onCopy?: (code: string) => void;
  style?: StyleProp<ViewStyle>;
}
export const CodeBlock = forwardRef<View, CodeBlockProps>(function CodeBlock(
  { code, language = "text", title, showLineNumbers, copyable = true, onCopy,
    accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const [status, setStatus] = useState("");
  const lines = code.replace(/\n$/, "").split("\n");
  const shown = showLineNumbers
    ? lines.map((line, i) => `${i + 1}  ${line}`).join("\n") : code;
  return (
    <View {...props} ref={ref}
      accessibilityLabel={accessibilityLabel
        ?? title ?? `${codeBlockLanguageLabel(language)} code`}
      style={[styles.card, {
        backgroundColor: tokens.surface, borderColor: tokens.border,
      }, style]}>
      <View style={styles.rowBetween}>
        <Text style={[styles.bold, { color: tokens.text }]}>
          {title ? `${title} · ` : ""}{codeBlockLanguageLabel(language)}
        </Text>
        {copyable ? (
          <Pressable accessibilityRole="button"
            accessibilityLabel={codeBlockCopyLabel(title, language)}
            onPress={() => {
              if (onCopy) { onCopy(code); setStatus("Copied to clipboard."); }
              else setStatus("Copy is not wired up — pass onCopy to enable it.");
            }}
            style={[styles.control, {
              borderColor: tokens.border, backgroundColor: tokens.surfaceRaised,
            }]}>
            <Text style={[styles.bold, { color: tokens.text }]}>Copy</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal>
        <Text selectable style={[styles.code, { color: tokens.text }]}>{shown}</Text>
      </ScrollView>
      {status ? (
        <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
          {status}
        </Text>
      ) : null}
    </View>
  );
});

/* -------------------------------- DataTable -------------------------------- */

export interface DataTableProps extends Omit<ViewProps, "style"> {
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
  style?: StyleProp<ViewStyle>;
}
export const DataTable = forwardRef<View, DataTableProps>(function DataTable(
  { label, columns, rows, sort, defaultSort, onSortChange, selectable,
    selectedIds, defaultSelectedIds = [], onSelectionChange, searchable,
    filterLabel = "Filter rows", pageSize, page, defaultPage = 1, onPageChange,
    emptyText = "No rows match.", accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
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
  const rowName = (row: DataTableRow) => String(row.cells[columns[0]?.key] ?? row.id);
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.stack, style]}>
      <Text accessibilityRole="header" style={[styles.title, { color: tokens.text }]}>
        {label}
      </Text>
      {searchable ? (
        <TextInput accessibilityLabel={filterLabel} placeholder={filterLabel}
          value={query} onChangeText={(text) => { setQuery(text); setPage(1); }}
          placeholderTextColor={tokens.muted}
          style={[styles.input, {
            borderColor: tokens.border, backgroundColor: tokens.surfaceRaised,
            color: tokens.text,
          }]} />
      ) : null}
      <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
        {dataTableStatusText(visible.length, filtered.length, selected.length)}
      </Text>
      <ScrollView horizontal>
        <View>
          <View style={[styles.tableRow, { borderColor: tokens.border }]}>
            {selectable ? <View style={styles.selectCell} /> : null}
            {columns.map((column) => column.sortable ? (
              <Pressable key={column.key} accessibilityRole="button"
                accessibilityLabel={`Sort by ${column.label}${
                  currentSort?.key === column.key
                    ? `, currently ${currentSort.direction}` : ""}`}
                accessibilityState={finalComponentAccessibilityState(
                  currentSort?.key === column.key)}
                onPress={() => setSort(column.key)} style={styles.cell}>
                <Text style={[styles.bold, { color: tokens.text }]}>
                  {column.label}
                  {currentSort?.key === column.key
                    ? currentSort.direction === "ascending" ? " ↑" : " ↓" : " ↕"}
                </Text>
              </Pressable>
            ) : (
              <View key={column.key} style={styles.cell}>
                <Text style={[styles.bold, { color: tokens.text }]}>{column.label}</Text>
              </View>
            ))}
          </View>
          {visible.length ? visible.map((row) => {
            const isSelected = selected.includes(row.id);
            return (
              <View key={row.id} style={[styles.tableRow, {
                borderColor: tokens.border,
                backgroundColor: isSelected ? tokens.surface : "transparent",
              }]}>
                {selectable ? (
                  <Pressable accessibilityRole="checkbox"
                    accessibilityLabel={`Select row ${rowName(row)}`}
                    accessibilityState={finalComponentCheckedState(isSelected)}
                    onPress={() => setSelected(toggleDataTableSelection(selected, row.id))}
                    style={styles.selectCell}>
                    <Text style={{ color: tokens.text }}>
                      {isSelected ? "☑ Selected" : "☐"}
                    </Text>
                  </Pressable>
                ) : null}
                {columns.map((column) => (
                  <View key={column.key} style={styles.cell}>
                    <Text style={{ color: tokens.text }}>
                      {String(row.cells[column.key] ?? "")}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }) : <Text style={{ color: tokens.muted }}>{emptyText}</Text>}
        </View>
      </ScrollView>
      {pageSize && totalPages > 1 ? (
        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous page"
            accessibilityState={{ disabled: currentPage <= 1 }}
            disabled={currentPage <= 1} onPress={() => setPage(currentPage - 1)}
            style={[styles.control, {
              borderColor: tokens.border, backgroundColor: tokens.surface,
              opacity: currentPage <= 1 ? 0.55 : 1,
            }]}>
            <Text style={[styles.bold, { color: tokens.text }]}>Previous</Text>
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
            Page {currentPage} of {totalPages}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Next page"
            accessibilityState={{ disabled: currentPage >= totalPages }}
            disabled={currentPage >= totalPages} onPress={() => setPage(currentPage + 1)}
            style={[styles.control, {
              borderColor: tokens.border, backgroundColor: tokens.surface,
              opacity: currentPage >= totalPages ? 0.55 : 1,
            }]}>
            <Text style={[styles.bold, { color: tokens.text }]}>Next</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
});

/* -------------------------------- DatePicker ------------------------------- */

export interface DatePickerProps extends Omit<ViewProps, "style"> {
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
  locale?: string;
  weekStartsOn?: 0 | 1;
  style?: StyleProp<ViewStyle>;
}
export const DatePicker = forwardRef<View, DatePickerProps>(function DatePicker(
  { label, value, defaultValue, onValueChange, min, max, disabledDates,
    description, error, required, disabled, locale = "en", weekStartsOn = 1,
    accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const [internal, setInternal] = useState(defaultValue ?? "");
  const current = value ?? internal;
  const [open, setOpen] = useState(false);
  const shownError = error ?? datePickerError(current, { min, max, disabledDates });
  const setValue = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.stack, style]}>
      <Text style={[styles.bold, { color: tokens.text }]}>
        {label}{required ? " *" : ""}
      </Text>
      {description ? <Text style={{ color: tokens.muted }}>{description}</Text> : null}
      <View style={styles.controls}>
        <TextInput accessibilityLabel={label}
          accessibilityHint={shownError ? `Error: ${shownError}` : description}
          placeholder="yyyy-mm-dd" value={current} editable={!disabled}
          autoCapitalize="none" autoCorrect={false}
          onChangeText={setValue} placeholderTextColor={tokens.muted}
          style={[styles.input, styles.flex, {
            borderColor: shownError ? tokens.danger : tokens.border,
            backgroundColor: tokens.surfaceRaised, color: tokens.text,
            opacity: disabled ? 0.55 : 1,
          }]} />
        <Pressable accessibilityRole="button"
          accessibilityLabel={`Open calendar for ${label}`}
          accessibilityState={{ expanded: open, disabled: Boolean(disabled) }}
          disabled={disabled} onPress={() => setOpen(!open)}
          style={[styles.control, {
            borderColor: tokens.border, backgroundColor: tokens.surface,
            opacity: disabled ? 0.55 : 1,
          }]}>
          <Text style={[styles.bold, { color: tokens.text }]}>Calendar</Text>
        </Pressable>
      </View>
      {open ? (
        <Calendar label={label} value={current || undefined}
          onValueChange={(next) => { setValue(next); setOpen(false); }}
          min={min} max={max} disabledDates={disabledDates}
          locale={locale} weekStartsOn={weekStartsOn} disabled={disabled} />
      ) : null}
      <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
        {datePickerValueText(current, locale)}
      </Text>
      {shownError ? (
        <Text accessibilityLiveRegion="assertive" style={{ color: tokens.danger }}>
          {shownError}
        </Text>
      ) : null}
    </View>
  );
});

/* ------------------------------- Questionnaire ------------------------------ */

export interface QuestionnaireProps extends Omit<ViewProps, "style"> {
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
  style?: StyleProp<ViewStyle>;
}
export const Questionnaire = forwardRef<View, QuestionnaireProps>(function Questionnaire(
  { title, questions, answers, defaultAnswers = {}, onAnswersChange, step,
    defaultStep = 0, onStepChange, onSubmit, submitLabel = "Submit answers",
    emptyText = "No questions yet.", accessibilityLabel, style, ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const colors = chartBarColors(tokens);
  const [internalAnswers, setInternalAnswers] =
    useState<QuestionnaireAnswers>(defaultAnswers);
  const currentAnswers = answers ?? internalAnswers;
  const [internalStep, setInternalStep] = useState(defaultStep);
  const currentStep = clampQuestionnaireStep(step ?? internalStep, questions.length);
  const [error, setError] = useState<string | null>(null);
  const question = questions[currentStep];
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
    if (problem) { setError(problem); return; }
    if (currentStep >= questions.length - 1) onSubmit?.(currentAnswers);
    else setStep(currentStep + 1);
  };
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? title}
      style={[styles.card, {
        backgroundColor: tokens.surfaceRaised, borderColor: tokens.border,
      }, style]}>
      <Text accessibilityRole="header" style={[styles.title, { color: tokens.text }]}>
        {title}
      </Text>
      {question ? (
        <>
          <Text accessibilityLiveRegion="polite" style={{ color: tokens.muted }}>
            {questionnaireStepText(currentStep, questions.length)} ·{" "}
            {progress.answered} of {progress.total} answered
          </Text>
          <View accessibilityRole="progressbar"
            accessibilityLabel={`${title} progress`}
            accessibilityValue={{
              min: 0, max: 100, now: progress.percent,
              text: `${progress.answered} of ${progress.total} answered`,
            }}
            style={[styles.barTrack, {
              backgroundColor: colors.trackColor, borderColor: colors.borderColor,
            }]}>
            <View style={[styles.bar, {
              backgroundColor: colors.barColor, width: `${progress.percent}%`,
            }]} />
          </View>
          <Text accessibilityRole="header" style={[styles.bold, { color: tokens.text }]}>
            {question.label}{question.required ? " *" : ""}
          </Text>
          {question.description
            ? <Text style={{ color: tokens.muted }}>{question.description}</Text> : null}
          {question.type === "text" ? (
            <TextInput accessibilityLabel={question.label} multiline
              placeholder={question.placeholder}
              value={typeof currentAnswers[question.id] === "string"
                ? currentAnswers[question.id] as string : ""}
              onChangeText={(text) => setAnswers(
                { ...currentAnswers, [question.id]: text })}
              placeholderTextColor={tokens.muted}
              style={[styles.input, styles.textArea, {
                borderColor: tokens.border, backgroundColor: tokens.surface,
                color: tokens.text,
              }]} />
          ) : (question.options ?? []).map((option) => {
            const checked = question.type === "multiple"
              ? Array.isArray(currentAnswers[question.id])
                && (currentAnswers[question.id] as string[]).includes(option.value)
              : currentAnswers[question.id] === option.value;
            return (
              <Pressable key={option.value}
                accessibilityRole={question.type === "multiple" ? "checkbox" : "radio"}
                accessibilityLabel={option.description
                  ? `${option.label}. ${option.description}` : option.label}
                accessibilityState={finalComponentCheckedState(checked)}
                onPress={() => setAnswers(question.type === "multiple"
                  ? toggleQuestionnaireOption(currentAnswers, question.id, option.value)
                  : { ...currentAnswers, [question.id]: option.value })}
                style={[styles.option, {
                  borderColor: checked ? tokens.accent : tokens.border,
                  backgroundColor: tokens.surface,
                }]}>
                <Text style={{ color: tokens.text }}>
                  {checked ? "☑" : "☐"} {option.label}
                </Text>
                {option.description
                  ? <Text style={{ color: tokens.muted }}>{option.description}</Text>
                  : null}
              </Pressable>
            );
          })}
          {error ? (
            <Text accessibilityLiveRegion="assertive" style={{ color: tokens.danger }}>
              {error}
            </Text>
          ) : null}
          <View style={styles.controls}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back"
              accessibilityState={{ disabled: currentStep === 0 }}
              disabled={currentStep === 0} onPress={() => setStep(currentStep - 1)}
              style={[styles.control, {
                borderColor: tokens.border, backgroundColor: tokens.surface,
                opacity: currentStep === 0 ? 0.55 : 1,
              }]}>
              <Text style={[styles.bold, { color: tokens.text }]}>Back</Text>
            </Pressable>
            <Pressable accessibilityRole="button"
              accessibilityLabel={currentStep >= questions.length - 1
                ? submitLabel : "Next"}
              onPress={advance}
              style={[styles.control, {
                borderColor: tokens.accent, backgroundColor: tokens.accent,
              }]}>
              <Text style={[styles.bold, { color: tokens.onAccent }]}>
                {currentStep >= questions.length - 1 ? submitLabel : "Next"}
              </Text>
            </Pressable>
          </View>
        </>
      ) : <Text style={{ color: tokens.muted }}>{emptyText}</Text>}
    </View>
  );
});

/* --------------------------------- Sidebar --------------------------------- */

export interface SidebarProps extends Omit<ViewProps, "style"> {
  label: string;
  title?: string;
  groups: SidebarGroup[];
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
  onSelect?: (item: SidebarItem) => void;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
export const Sidebar = forwardRef<View, SidebarProps>(function Sidebar(
  { label, title, groups, collapsed, defaultCollapsed = false, onCollapsedChange,
    collapsible = true, onSelect, footer, accessibilityLabel, style, children,
    ...props }, ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const [internal, setInternal] = useState(defaultCollapsed);
  const isCollapsed = collapsed ?? internal;
  const setCollapsed = (next: boolean) => {
    if (collapsed === undefined) setInternal(next);
    onCollapsedChange?.(next);
  };
  return (
    <View {...props} ref={ref} accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.card, isCollapsed ? styles.sidebarCollapsed : styles.sidebar, {
        backgroundColor: tokens.surface, borderColor: tokens.border,
      }, style]}>
      <View style={styles.rowBetween}>
        {title && !isCollapsed ? (
          <Text accessibilityRole="header" style={[styles.title, { color: tokens.text }]}>
            {title}
          </Text>
        ) : <View />}
        {collapsible ? (
          <Pressable accessibilityRole="button"
            accessibilityLabel={sidebarToggleLabel(isCollapsed, label)}
            accessibilityState={{ expanded: !isCollapsed }}
            onPress={() => setCollapsed(!isCollapsed)}
            style={[styles.control, {
              borderColor: tokens.border, backgroundColor: tokens.surfaceRaised,
            }]}>
            <Text style={[styles.bold, { color: tokens.text }]}>
              {isCollapsed ? "»" : "«"}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {groups.map((group) => (
        <View key={group.id} style={styles.stack}>
          {group.label && !isCollapsed ? (
            <Text accessibilityRole="header"
              style={[styles.groupLabel, { color: tokens.muted }]}>
              {group.label}
            </Text>
          ) : null}
          {group.items.map((item) => {
            const colors = sidebarItemColors(item.current, tokens);
            return (
              <Pressable key={item.id}
                accessibilityRole={item.href ? "link" : "button"}
                accessibilityLabel={sidebarItemLabel(item, isCollapsed)}
                accessibilityState={finalComponentAccessibilityState(
                  item.current, item.disabled)}
                disabled={item.disabled} onPress={() => onSelect?.(item)}
                style={[styles.sidebarItem, {
                  backgroundColor: colors.backgroundColor,
                  borderColor: colors.borderColor,
                  opacity: item.disabled ? 0.55 : 1,
                }]}>
                {!isCollapsed ? (
                  <>
                    {item.icon ? (
                      <Icon {...(typeof item.icon === "string"
                        ? { name: item.icon } : { definition: item.icon })}
                        size="md" color={colors.color} />
                    ) : null}
                    <Text style={[styles.bold, styles.flex, { color: colors.color }]}>
                      {item.label}
                    </Text>
                    {item.current
                      ? <Text style={{ color: tokens.accent }}>Current</Text> : null}
                    {item.badge
                      ? <Text style={{ color: tokens.muted }}>{item.badge}</Text> : null}
                  </>
                ) : item.icon ? (
                  <Icon {...(typeof item.icon === "string"
                    ? { name: item.icon } : { definition: item.icon })}
                    size="md" color={colors.color} />
                ) : (
                  <Text style={[styles.bold, { color: colors.color }]}>
                    {sidebarItemInitial(item)}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
      {children}
      {footer}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderWidth: 1, borderRadius: finalComponentMetrics.radius, padding: 16, gap: 12,
  },
  stack: { gap: 8 },
  flex: { flex: 1 },
  title: { fontSize: 18, fontWeight: "700" },
  bold: { fontWeight: "600" },
  rowBetween: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12,
  },
  controls: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  control: {
    minHeight: finalComponentMetrics.controlMinHeight,
    minWidth: finalComponentMetrics.controlMinWidth,
    alignItems: "center", justifyContent: "center",
    paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderRadius: 10,
  },
  input: {
    minHeight: finalComponentMetrics.controlMinHeight,
    paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderRadius: 10,
    fontSize: 16,
  },
  textArea: { minHeight: 88, textAlignVertical: "top" },
  barTrack: {
    height: finalComponentMetrics.barHeight, borderWidth: 1, borderRadius: 6,
    overflow: "hidden",
  },
  bar: { height: "100%" },
  code: { fontFamily: "monospace", fontSize: 14, lineHeight: 22 },
  tableRow: {
    flexDirection: "row", alignItems: "center", borderTopWidth: 1,
  },
  cell: {
    minWidth: 120, minHeight: finalComponentMetrics.controlMinHeight,
    justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8,
  },
  selectCell: {
    minWidth: 96, minHeight: finalComponentMetrics.controlMinHeight,
    justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8,
  },
  option: {
    minHeight: finalComponentMetrics.optionMinHeight, justifyContent: "center",
    gap: 2, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1,
    borderRadius: 12,
  },
  sidebar: { width: 256, maxWidth: "100%" },
  sidebarCollapsed: { width: 80 },
  groupLabel: { fontSize: 12, fontWeight: "700", textTransform: "uppercase" },
  sidebarItem: {
    minHeight: finalComponentMetrics.itemMinHeight, flexDirection: "row",
    alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1, borderRadius: 10,
  },
});
