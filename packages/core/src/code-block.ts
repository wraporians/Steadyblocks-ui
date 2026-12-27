import type { ComponentSpec } from "./spec.js";

const languageNames: Record<string, string> = {
  ts: "TypeScript", tsx: "TypeScript (TSX)", js: "JavaScript", jsx: "JavaScript (JSX)",
  json: "JSON", html: "HTML", css: "CSS", sh: "Shell", bash: "Bash", shell: "Shell",
  vue: "Vue", md: "Markdown", sql: "SQL", py: "Python", text: "Plain text", txt: "Plain text",
};
/** Human language label for the header; unknown languages are title-cased, never hidden. */
export function codeBlockLanguageLabel(language?: string): string {
  const key = (language ?? "text").trim().toLowerCase();
  if (!key) return "Plain text";
  return languageNames[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}
export function codeBlockLines(code: string): string[] {
  return code.replace(/\n$/, "").split("\n");
}
export function codeBlockCopyLabel(title?: string, language?: string): string {
  return title ? `Copy code: ${title}` : `Copy ${codeBlockLanguageLabel(language)} code`;
}

export const codeBlockSpec: ComponentSpec = {
  name: "code-block",
  states: ["default", "copied", "copy-failed"],
  aria: {
    role: "figure/div with a visible header naming the language (and title/filename when given); code in pre/code, never an image of code",
    copy: "copy is a real button labelled Copy code (naming the title/language); success/failure is announced in a polite live region and shown as text",
    scroll: "the pre is keyboard-focusable (tabIndex 0) with an aria-label so long lines can be scrolled by keyboard",
    lines: "line numbers, when shown, are aria-hidden so they are not read as code",
  },
  keyboard: [
    "Tab reaches the copy button and the scrollable pre; arrow keys scroll long code",
    "Enter/Space on the copy button copies the exact code string",
  ],
  agentRules: [
    'Import from the framework package root: import { CodeBlock } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "code is the exact string (required); language names the syntax for the header label; title names the snippet/filename; showLineNumbers is visual only.",
    "No syntax-highlighting dependency is bundled: code renders as plain text in semantic tokens — do not claim highlighted output.",
    "Copy uses the clipboard on web with an announced failure state; React Native calls onCopy (the app owns its clipboard) and shows the same status text.",
    "Never put secrets in code samples; the copy button makes them one click from anywhere.",
    "Style only through semantic tokens (--sb-surface, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function codeBlockClassName(extra?: string): string {
  return ["sb-code-block", extra].filter(Boolean).join(" ");
}
