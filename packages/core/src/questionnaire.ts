import type { ComponentSpec } from "./spec.js";

export const questionnaireQuestionTypes = ["single", "multiple", "text"] as const;
export type QuestionnaireQuestionType = (typeof questionnaireQuestionTypes)[number];

export interface QuestionnaireOption { value: string; label: string; description?: string }
export interface QuestionnaireQuestion {
  id: string;
  label: string;
  type: QuestionnaireQuestionType;
  options?: QuestionnaireOption[];
  description?: string;
  required?: boolean;
  placeholder?: string;
}
export type QuestionnaireAnswer = string | string[];
export type QuestionnaireAnswers = Record<string, QuestionnaireAnswer>;

export function isQuestionAnswered(
  question: QuestionnaireQuestion, answers: QuestionnaireAnswers,
): boolean {
  const answer = answers[question.id];
  if (Array.isArray(answer)) return answer.length > 0;
  return typeof answer === "string" && answer.trim().length > 0;
}
/** Answered/total counts plus a 0-100 percent for the progress bar. */
export function questionnaireProgress(
  questions: readonly QuestionnaireQuestion[], answers: QuestionnaireAnswers,
): { answered: number; total: number; percent: number } {
  const total = questions.length;
  const answered = questions.filter((q) => isQuestionAnswered(q, answers)).length;
  return { answered, total, percent: total ? Math.round((answered / total) * 100) : 0 };
}
export function questionnaireStepText(step: number, total: number): string {
  return total ? `Question ${Math.min(step + 1, total)} of ${total}` : "No questions";
}
export function clampQuestionnaireStep(step: number, total: number): number {
  return Math.min(Math.max(0, step), Math.max(0, total - 1));
}
/** Validation message for one question, or null when it may be left. */
export function questionnaireQuestionError(
  question: QuestionnaireQuestion, answers: QuestionnaireAnswers,
): string | null {
  if (question.required && !isQuestionAnswered(question, answers)) {
    return question.type === "text"
      ? "Write an answer to continue." : "Choose an answer to continue.";
  }
  return null;
}
export function toggleQuestionnaireOption(
  answers: QuestionnaireAnswers, questionId: string, value: string,
): QuestionnaireAnswers {
  const current = answers[questionId];
  const list = Array.isArray(current) ? current : [];
  return {
    ...answers,
    [questionId]: list.includes(value)
      ? list.filter((v) => v !== value) : [...list, value],
  };
}

export const questionnaireSpec: ComponentSpec = {
  name: "questionnaire",
  states: ["default", "in-progress", "invalid-step", "complete", "empty"],
  aria: {
    role: "one question per step inside fieldset with the question as legend (radio group for single, checkboxes for multiple, labelled text input/textarea for text)",
    progress: "progress is text (Question n of m, x answered) plus a progressbar with aria-valuenow — never a bar alone",
    navigation: "Back/Next are real buttons; the last step submits with a submitLabel naming the outcome; moving steps announces the new question politely",
    error: "a required unanswered question blocks Next with a role=alert message tied to the fieldset via aria-describedby",
  },
  keyboard: [
    "Radio options: arrows move and select (native radio group); checkboxes/text keep native keys",
    "Tab reaches options then Back/Next in order; Enter on Next advances when the step is valid",
  ],
  agentRules: [
    'Import from the framework package root: import { Questionnaire } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "title + questions=[{ id, label, type: single|multiple|text, options, description, required, placeholder }] are required data; answers/onAnswersChange (Vue v-model:answers) hold string (single/text) or string[] (multiple) per question id; onSubmit receives the final answers.",
    "step/onStepChange (Vue v-model:step) or defaultStep control the current question; required questions block Next with an announced error, optional ones may be skipped.",
    "Keep one idea per question and option labels self-contained; Questionnaire is a stepped form, not a quiz scorer — scoring/branching belongs to the app.",
    "React Native: radio/checkbox Pressables >=44dp with checked state, TextInput for text, progress text + bar Views, Back/Next Pressables.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function questionnaireClassName(extra?: string): string {
  return ["sb-questionnaire", extra].filter(Boolean).join(" ");
}
