import { Typography } from "../src/index.js";
export default { title: "Components/Typography", component: Typography };
export const Scale = () => (
  <div style={{ display: "grid", gap: 12, maxWidth: 720 }}>
    <Typography variant="h1">Heading 1 — page title</Typography>
    <Typography variant="h2">Heading 2 — section</Typography>
    <Typography variant="h3">Heading 3 — subsection</Typography>
    <Typography variant="h4">Heading 4 — group</Typography>
    <Typography variant="lead">Lead paragraph introduces the section in larger, muted text with comfortable leading.</Typography>
    <Typography variant="body">Body text keeps a readable measure (65ch) and 1.65 leading so long paragraphs stay comfortable in every palette, light or dark.</Typography>
    <Typography variant="small">Small text for captions and dense metadata.</Typography>
    <Typography variant="muted">Muted text for lower-emphasis supporting detail — still AA contrast.</Typography>
    <Typography>Inline code looks like <Typography variant="code">import {"{ Button }"} from "@steadyblocks/react"</Typography> inside a sentence.</Typography>
  </div>
);
export const HeadingLevelDecoupled = () => (
  <div style={{ display: "grid", gap: 8 }}>
    <Typography variant="h2" as="h3">Looks like h2, announced as h3 (outline order kept)</Typography>
    <Typography variant="muted">Use as when the visual size and the document outline disagree — never skip a level for styling.</Typography>
  </div>
);
export const Article = () => (
  <article style={{ display: "grid", gap: 12, maxWidth: 720 }}>
    <Typography variant="h1">Comfort tokens, honest contracts</Typography>
    <Typography variant="lead">Four curated palettes, light and dark, with accessibility in the spec — not bolted on after.</Typography>
    <Typography variant="h2">Why semantic tokens</Typography>
    <Typography>Components reference surface, text, muted, border, accent and focus. A palette swap re-themes everything without touching component code.</Typography>
    <Typography variant="small">Reading time: 4 minutes</Typography>
  </article>
);
