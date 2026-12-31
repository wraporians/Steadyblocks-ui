---
name: anti-slop-ui-ux
description: Anti-AI-slop UI/UX rules — hierarchy before completeness, template tells banned, signs checklist and fix-pass order. Use for any website, docs page or product UI.
---

# Anti-slop UI/UX
Use for any website, space, docs, portfolio or product UI.
- Hierarchy before completeness: one primary message/action per screen/section; demote or cut, never add another equal card grid.
- Ban template tells: badge pill + italic serif accent headline, fake product window with perfect checkmarks, eyebrow->H2->paragraph->uniform cards repeated, numbered labels without sequence, status pills everywhere, 3-card feature rows, gradient/glass/glow, >2 font families.
- Composition varies by content: spec tables, code-first, full-bleed working product, dense searchable tables, asymmetry/rest/climax. Product working above fold.
- Typography: one voice (sans+mono), real scale/measure/leading; serif accent at most once.
- Copy: each claim once, concrete nouns/numbers, no not-X-Y defensiveness, em-dash triads, intensifiers, generic one-liners.
- Identity from product concept (motif only this product can own), not decoration.
- Mobile first screen: headline/action visible, compact nav, controls not above H1.
- QA screenshots desktop/mobile, squint test hierarchy, remove 30% before adding.
## AI-look signs checklist and fix order
Adapted in our own words from Unslop by Damir Sokolovsky (github.com/heydamir/unslop), licensed CC BY 4.0 — attribution to the original author required; audited 2026-12-26. Its scripts, story video and paid image services are deliberately not adopted. This section is subordinate to the rules above and to any approved blueprint: where they conflict, the stricter rule and the blueprint win, and a screen that already passes gets said so, not redesigned for activity.
- Signs to scan for, each named in the audit receipt when found: purple/violet gradient as the default brand colour; glow, glassmorphism and drop-shadow decoration with no product reason; emoji used as icons or section labels; shouty or hype copy ("supercharge", "seamless", exclamation stacking); uneven spacing rhythm (random gaps instead of one scale); uniform rounded cards for unlike content; generic stock-feel hero visuals; centred-everything layout with no hierarchy decision.
- Fix in this pass order, one pass at a time, re-screenshotting between passes: spacing scale first, then colour (one deliberate palette, gradient only with a reason), icons (one real icon set, no emoji labels), copy (concrete, claim once), type scale, layout/composition, small details (borders, radii, shadows), visuals (real product/code over stock), motion last (purposeful, reduced-motion safe).
- Receipt for a UI task names: signs found, passes actually run, and any sign deliberately kept with its product reason. "Cleaned up the design" without the sign list does not count.
## Reels/video
- No generic slide templates, stock hook phrasing, identical pacing/layout every reel, synthetic-sounding script, hashtag stuffing.
- Real code/editor context, specific production consequence, human phrasing, varied shot rhythm, captions like a developer talking to peers.

## Additions 2026-12-30 (from fix-AI-slop review)

- **Show, don't chart:** draw a quantity inside its own container where one exists (budget/quota/progress as container-fill meter) before reaching for gauge/donut/stat walls. Tabular number always beside the fill, never colour/shape alone, AA fill-vs-track, plain outline only — textured skins cross into refused skeuomorphism.
- **Needs-you colour:** in dashboards/agent surfaces, reserve one hue to mean exactly "needs you" and spend it on nothing else — not buttons, selection, or chart series. Pair with text+shape, never colour alone.
- **Don't shrink, rearrange:** at breakpoints reorder by priority — primary region first and full-size, secondary demoted or hidden. Shrinking everything to fit (small text, cramped catalogue) is the slop symptom.
- **Crew/path recipe:** actors/status left, trajectory/timeline right for agent-status and queue surfaces. Roadmap recipe, not a universal rule.

## Additions 2026-12-31 (adapted from Impeccable)
Concepts adapted in our own words from Impeccable by Paul Bakaus (github.com/pbakaus/impeccable), Apache-2.0. Detector adopted advisory-only, pinned, telemetry off; its skill/hooks not adopted. This section is subordinate to the rules above and any approved blueprint. It judges how a page looks, never whether its claims are true — verified-claims checks stay separate and mandatory.

- **Side-tab accent:** a thick coloured bar down one side of a rounded card is a template tell; use a full border, a datum rule, or nothing. Accent borders on rounded corners read as decoration, not structure.
- **Icon-tile stack:** a rounded icon tile above every heading in a row is the 3-card tell made precise. Icons earn their place by aiding scanning, not by filling a tile grid.
- **Aphoristic cadence:** three or more sections each landing on a short contrarian one-liner is generated copy rhythm. Vary sentence length and shape; one sharp line per page at most.
- **Repeated container text:** the same label repeated inside one container (eyebrow, heading and caption all saying the same thing) — claim once, then add information or cut.
- **Content hidden at rest:** content invisible until hover or a scroll trigger fails touch, keyboard and reduced-motion users. Visible by default; motion may enhance, never gate.
- **Hover layout shift:** layout that moves on hover/focus (growing borders, shifting text) is a comfort defect. Reserve space or change paint only.
- **Token drift:** font, colour, radius or size values outside the design tokens are drift, named in the receipt. The check reads this repo's semantic tokens, not a DESIGN.md.
- **Preset-aware ignores:** cream palettes and hard offset shadows can be the point of a deliberately chosen style preset, not slop, when the preset is chosen deliberately and AA receipts pass. Scanner ignores for these carry a written reason per preset, never a blanket disable.
- **Fashion rules ignored:** a font flagged only for being common (Inter, Roboto, Geist) is not a defect; brand font choice stands.
