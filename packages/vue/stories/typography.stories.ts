import { h } from "vue";
import { Typography } from "../src/index.js";
export default { title: "Components/Typography", component: Typography };
export const Scale = () =>
  h("div", { style: "display:grid;gap:12px;max-width:720px" }, [
    h(Typography, { variant: "h1" }, () => "Heading 1 — page title"),
    h(Typography, { variant: "h2" }, () => "Heading 2 — section"),
    h(Typography, { variant: "h3" }, () => "Heading 3 — subsection"),
    h(Typography, { variant: "h4" }, () => "Heading 4 — group"),
    h(Typography, { variant: "lead" }, () => "Lead paragraph introduces the section in larger, muted text with comfortable leading."),
    h(Typography, { variant: "body" }, () => "Body text keeps a readable measure (65ch) and 1.65 leading so long paragraphs stay comfortable in every palette, light or dark."),
    h(Typography, { variant: "small" }, () => "Small text for captions and dense metadata."),
    h(Typography, { variant: "muted" }, () => "Muted text for lower-emphasis supporting detail — still AA contrast."),
    h(Typography, null, () => ["Inline code looks like ", h(Typography, { variant: "code" }, () => 'import { Button } from "@steadyblocks/vue"'), " inside a sentence."]),
  ]);
export const HeadingLevelDecoupled = () =>
  h("div", { style: "display:grid;gap:8px" }, [
    h(Typography, { variant: "h2", as: "h3" }, () => "Looks like h2, announced as h3 (outline order kept)"),
    h(Typography, { variant: "muted" }, () => "Use as when the visual size and the document outline disagree — never skip a level for styling."),
  ]);
export const Article = () =>
  h("article", { style: "display:grid;gap:12px;max-width:720px" }, [
    h(Typography, { variant: "h1" }, () => "Comfort tokens, honest contracts"),
    h(Typography, { variant: "lead" }, () => "Four curated palettes, light and dark, with accessibility in the spec — not bolted on after."),
    h(Typography, { variant: "h2" }, () => "Why semantic tokens"),
    h(Typography, null, () => "Components reference surface, text, muted, border, accent and focus. A palette swap re-themes everything without touching component code."),
    h(Typography, { variant: "small" }, () => "Reading time: 4 minutes"),
  ]);
