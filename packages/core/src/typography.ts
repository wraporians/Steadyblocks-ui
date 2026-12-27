import type { ComponentSpec } from "./spec.js";

export const typographyVariants = ["h1", "h2", "h3", "h4", "lead", "body", "small", "muted", "code"] as const;
export type TypographyVariant = (typeof typographyVariants)[number];

export const typographyElements = ["h1", "h2", "h3", "h4", "p", "small", "code", "span"] as const;
export type TypographyElement = (typeof typographyElements)[number];

const variantElements: Record<TypographyVariant, TypographyElement> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  lead: "p",
  body: "p",
  small: "small",
  muted: "p",
  code: "code",
};

/**
 * Semantic element for a variant. `as` overrides the element without changing
 * the visual variant, so heading level follows the document outline — never
 * pick a heading variant just for its size and skip levels.
 */
export function typographyElement(variant: TypographyVariant = "body", as?: TypographyElement): TypographyElement {
  return as && (typographyElements as readonly string[]).includes(as) ? as : variantElements[variant] ?? "p";
}

export function isTypographyHeading(variant: TypographyVariant, as?: TypographyElement): boolean {
  return ["h1", "h2", "h3", "h4"].includes(typographyElement(variant, as));
}

export const typographySpec: ComponentSpec = {
  name: "typography",
  states: ["default"],
  aria: {
    element: "variant picks the semantic element: h1-h4 headings, lead/body/muted paragraphs, small, code",
    heading: "heading level follows the document outline; use as to decouple visual size from level, never skip levels for styling",
    muted: "muted is lower-emphasis text in --sb-muted (AA-tested), never the only carrier of meaning",
  },
  keyboard: ["Typography is not focusable and has no keyboard behaviour; links inside keep their own"],
  agentRules: [
    'Import from the framework package root: import { Typography } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Variants: h1, h2, h3, h4, lead, body (default), small, muted, code. One h1 per page; heading levels must not skip.",
    "Need a different visual size than the outline level? Keep the variant for looks and set as for the element (e.g. variant=\"h2\" as=\"h3\").",
    "Body/lead keep a readable measure and comfortable leading from layout.css; do not shrink body text below the small variant.",
    "Style only through semantic tokens (--sb-text, --sb-muted, --sb-surface, --sb-border); never hard-code colours or font sizes inline.",
  ],
};

export function typographyClassName(variant: TypographyVariant = "body", extra?: string): string {
  return ["sb-typography", `sb-typography--${variant}`, extra].filter(Boolean).join(" ");
}
