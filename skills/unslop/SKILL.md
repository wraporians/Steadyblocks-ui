---
name: unslop
description: Anti-AI-slop system for UI, copy, reels/video and code-adjacent claims — signs checklists, fix passes, verified-claims gate, advisory Impeccable detector, receipts. Use before shipping any public surface, post, caption, README, landing page, dashboard or launch clip, and when auditing existing work for generated feel.
---

# Unslop

One skill packaging the anti-slop system used in this repo. The detailed
UI rules live in `../anti-slop-ui-ux/SKILL.md`; this skill references them
and does not replace them. Where this file and an approved blueprint, locked
design system, or the maintainer's direct instruction conflict, the blueprint
and the maintainer win, and the stricter rule wins. A surface that already passes gets
said so, not redesigned for activity.

Core idea: a site/post/reel that smells of AI is one where nobody made
choices. Unslop is making the choices visible — hierarchy, identity from
the product, concrete claims, verified facts — and proving it with a receipt.

## Triggers — run unslop when

- Building or changing any website, space, docs page, portfolio, product UI,
  dashboard, landing page, README or launch clip.
- Writing public copy in the maintainer's name: README, docs, case studies,
  social posts, captions, profile copy, proposals.
- Producing reels/video (bug reels, launch clips, travel/promo).
- Auditing existing work that "feels generated", or before calling anything
  client-ready, clean, matching, or fixed live.
- Reviewing external skills/templates/repos that promise premium/cinematic
  output (audit first, adapt subsets only, install nothing blind).

## Rank order

1. The maintainer's direct instruction and approved blueprint (exact visual spec).
2. `anti-slop-ui-ux` rules.
3. This skill's checklists and passes.
4. Adapted subsets (Hallmark floor, Impeccable signs) — subordinate, stricter
   rule wins.
5. Any external template/skill — reference only until audited.

## Signs checklist — UI

Scan and name each sign found in the receipt:

- Badge pill + italic serif accent headline; eyebrow → H2 → paragraph →
  uniform cards repeated; 3-card feature rows; icon-tile above every heading.
- Fake product window with perfect checkmarks; hand-drawn browser/OS/phone
  chrome; generic stock-feel hero visual.
- Gradient/glass/glow decoration, purple/violet default brand colour,
  side-tab accent bar on a rounded card.
- Status pills everywhere, decorative status dots, numbered labels without
  sequence, middle-dot meta strings, arrow glued to link text.
- Uniform rounded cards for unlike content; card inside a card; centred-
  everything layout with no hierarchy decision.
- Emoji as icons or section labels; >2 font families; one italic/coloured
  word inside a heading.
- Uneven spacing rhythm (random gaps, not one scale); token drift — font,
  colour, radius or size values outside declared tokens.
- Content hidden at rest (hover/scroll-gated); hover/focus layout shift.
- Gauge/donut/stat walls; chart where the quantity could be shown in its
  own container; colour spent on decoration instead of meaning.
- Shrunk-to-fit mobile: small text, cramped catalogue, controls above H1,
  horizontal scroll.

## Signs checklist — copy

- Hype/shouty words: supercharge, seamless, cutting-edge, robust, delve,
  landscape, furthermore, "in today's", passionate about, results-driven,
  synergy, elevate, unlock, leverage, journey (unless literal).
- Claim repeated (eyebrow, heading and caption saying the same thing);
  aphoristic cadence — three sections each landing on a contrarian one-liner.
- Not-X-but-Y defensiveness, em-dash triads, triplet spam, intensifiers,
  generic one-liners, exclamation stacking.
- Invented metric, testimonial, review, address, logo, customer count or
  case study. Missing fact = absent or labelled slot, never plausible filler.
- Internal language on a public surface: phase, roadmap, status, process,
  push/build wording.
- Copy nobody would say aloud. Read-aloud test: would the author say this to a
  colleague? If not, rewrite first-person, direct, concrete specifics,
  varied sentence length, what broke / what was chosen / what it cost /
  what shipped.

## Signs checklist — reels/video

- Generic slide templates, dark-grid slides, pills, pagination; stock hook
  phrasing; identical pacing/layout every reel; hashtag stuffing.
- Silent video where narration is required; synthetic-sounding script;
  generic keyword CTA ("comment FORMULA") instead of a scene-specific
  question.
- Journey/build-in-public content where the slot is developer-concrete.
- First frame is a title card instead of the real broken scene; symptom and
  cost not visible in frame 1; code too small to read; character/mascot
  covering code.
- Launch clip: generic SaaS language, invented users/downloads, tone preset
  doing the work instead of real product UI, unreadable holds.

## Signs checklist — code-adjacent claims

- Claimed differentiator defined but not wired (tokens with zero consumption,
  feature flag with no consumer). Count consumption, toggle the axis,
  screenshot the change.
- Demo that duplicates the library by hand, names a font it never loads, or
  shows colours no token holds.
- Hue rotations of one lightness skeleton presented as a theme system.
- README/docs claims (counts, versions, platforms) not checked against the
  live registry/repo/site before writing.
- "Clean / ready / fixed live" announced from scoped checks. State exactly
  what was checked, whole surface and every entry point, or say unverified.

## The floor (never waivable)

Adapted subset of Hallmark (see Attribution). Binds even when marketing
rules step aside:

- Every colour/font from a declared token; no literal values scattered.
- No `transition: all`; never animate width/height/top/left; transform/
  opacity only, purposeful, reduced-motion fallback; content visible with
  scripting off.
- Visible `:focus-visible` instantly; hover/active/disabled/loading/error
  states where the control can be in them.
- No invented facts (above). No eyebrow/tracked-capital labels, decorative
  pills/dots, gradient/glass/glow, card-in-card, emoji icons, fake chrome,
  italic accent word.
- Phone layout cannot break: no horizontal scroll, `minmax(0, 1fr)` tracks,
  long headings wrap, capped measure so gutters grow on wide screens.
- Comfort/accessibility judged by real use, not contrast numbers alone;
  AA receipts still required where claimed.

## Design rules (the choices)

- Hierarchy before completeness: one primary message/action per screen or
  section; demote or cut, never add another equal card grid. Remove 30%
  before adding.
- Product working above the fold; composition varies by content — spec
  tables, code-first, full-bleed working product, dense searchable tables,
  asymmetry/rest/climax. Mirror test: would a neighbouring product get this
  exact combination? Change one structural decision and say which.
- Identity from the product concept: one signature only this product can
  own — the working object itself — shown at its best first. Motif, not
  decoration.
- Typography one voice (sans+mono), real scale/measure/leading; serif
  accent at most once.
- Show, don't chart: quantity inside its own container (budget/quota/
  progress as container-fill meter) before gauge/donut/stat walls. Tabular
  number beside the fill, never colour/shape alone, AA fill-vs-track,
  plain outline only — textured skins are refused skeuomorphism.
- Needs-you colour: in dashboards/agent surfaces one hue means exactly
  "needs you", spent on nothing else — not buttons, selection, chart
  series. Pair with text+shape.
- Don't shrink, rearrange: breakpoints reorder by priority — primary first
  and full-size, secondary demoted/hidden.
- Crew/path recipe: actors/status left, trajectory/timeline right for
  agent-status and queue surfaces.
- App screens: earned familiarity over invention; density is the design —
  tables before cards; every data region has loading (skeleton in shape),
  empty, error and full states; state in URL; destructive actions undoable
  or confirmed. Data-viz honesty: form follows data, bars from zero, one
  y-axis, one accent series, labels never wear data colour, sample data
  reads as sample.
- Landing pages only: headline + one supporting sentence + primary action
  on first screen; claim once; fullness from scale and real imagery.
- Client-facing surface: judge as first-time client vs competitor bar from
  desktop+mobile screenshots of every route/theme; dogfood the product on
  its own site; internal audits passing is not client-ready; honest
  coming-soon beats shipping the basic version. Logo rendered at 16/32px,
  single colour, dark and light, before presenting.

## Passes workflow

One pass at a time, re-screenshot between passes:

1. Pre-flight: read existing project — locked design doc, tokens, fonts,
   palette, framework, real product run/screenshot. State preserved vs
   introduced, with file references. Infer material/audience/use/tone when
   already answered; ask once, grouped, only for the rest. Facts never
   inferred.
2. Decisions stated once: shape, type/colour, chrome, first screen,
   signature, regions, material (real/pictures/absent). Redirect window.
3. Build first screen first; screenshot-review before building below it.
4. Fix passes in order: spacing scale → colour (one deliberate palette,
   gradient only with reason) → icons (one real set, no emoji labels) →
   copy (concrete, claim once, humanised) → type scale → layout/composition
   → small details (borders, radii, shadows) → visuals (real product/code
   over stock) → motion last (purposeful, reduced-motion safe).
5. Sweep before handoff: desktop+mobile screenshots, squint test, sign
   scan, focus/reduced-motion/phone checks, verified-claims gate, receipt.
   A fabricated pass is itself slop.

Reels/video pass: real scene in frame 1, expected-vs-actual headline, one
broken line/one fix where the format is a bug reel, readable zoomed code,
narration where the format requires it, any mascot/character never covering
code, scene-specific ending question, caption lint, frames sampled, audio
checked. Nothing publishes without the account owner approving finished
media + exact caption.

Launch-clip pass: plan first (hook ≤2s, reveal, 2–3 highlights, outro),
real product scene, polished/deadpan only, silent master with library music
added in-app, contact-sheet QA before render, approval before posting.
(Detail: `brag-launch-clip` skill.)

## Verified-claims gate (mandatory, separate from looks)

A scanner checks how a page looks, never whether what it says is true.
Before any public surface ships:

- Every number, version, count, platform, price and date checked against a
  live source (registry, repo, site) at writing time; stale pitch lines
  retired, not repeated.
- No invented reviews, users, downloads, metrics, testimonials, addresses.
- Anonymised client material stays anonymised everywhere — copy, metadata,
  slugs, docs, attached media/thumbnails/links.
- No private contact details on public surfaces; contact via the channels
  the project itself publishes.
- Public/internal separation: no internal story, phase or status language
  where a visitor lands.
- Unverified items named as unverified in the receipt, not smoothed over.

## Impeccable detector — advisory only

Impeccable (pbakaus/impeccable, Apache-2.0) adopted as detector only;
its skill/hooks not adopted (hooks can run independent of tool approval;
optional sign-in can upload reports — never sign in).

- Pinned version only (verified 2026-12-31: `impeccable@4.13.22`, 63
  deterministic rules, no LLM/API key, JSON/GitHub/SARIF, exit 0/2/1).
  Re-verify version before bumping; never floating `npx impeccable`.
- Telemetry off before any run: `DO_NOT_TRACK=1 IMPECCABLE_NO_TELEMETRY=1
  IMPECCABLE_OFFLINE=1`.
- Advisory/non-blocking in CI (`continue-on-error`), SARIF/JSON artifact
  kept; findings manually verified before acting — false positives
  documented with reason (for example a padding warning caused by a CSS
  variable pairing the scanner cannot resolve, or a typing-dot easing with
  reduced-motion handling, acceptable with reason).
- Preset-aware ignores: cream palette / hard offset shadow are the point
  of a deliberately chosen style preset, with AA
  receipts — ignore with written reason per preset, never blanket disable.
- Fashion rules ignored: common font (Inter/Roboto/Geist) is not a defect.
- Source scans undercount rendered rules (contrast/tiny-text/occlusion
  need a browser); say so in the receipt.
- Detector output never substitutes for screenshot QA or verified claims.

## Refused patterns (do not resurrect unasked)

- Cinematic video heroes, liquid glass, glassmorphism cards/heroes, glow,
  scroll-scrubbed film/scroll stories, parallax/tilt, preloaders, page
  transitions as decoration. (Template packs in that style were audited and skipped, 2026-12-30.)
- Neumorphism (boundary contrast cannot pass WCAG 1.4.11 3:1; fixing it
  deletes the style), skeuomorphic asset skins, Liquid Glass imitation.
  Glass only restricted: overlays over scrim, opacity floor, capped blur,
  solid fallback.
- Bento grid as theme (layout recipe only); dealt/random themes; per-build
  novelty — one stable identity, derived once, locked.
- Template packs and copy-a-design-and-reskin methods; paid MCPs loading
  unreviewed prompts/code into the agent; unpinned remote code.
- Keyword CTA bait, generic open-loop stacking in short reels, reveal-
  slowly where the viewer wants the fix fast.
- Magnetic buttons, velocity tilt, liquid heart and other pointer-only/
  vestibular micro-interactions in comfort surfaces.

## Receipt format

Every unslop run ends with a receipt. "Cleaned up the design" without the
sign list does not count.

```
Unslop receipt — <surface> — <date>
Signs found: <named signs, or none>
Passes run: <spacing/colour/icons/copy/type/layout/details/visuals/motion, subset actually run>
Kept deliberately: <sign + product reason, or none>
Verified claims: <checked live: list; unverified: list>
Detector: <impeccable pinned version, telemetry off, findings + FP dispositions, or not run + why>
QA: <screenshots desktop/mobile routes/themes; squint; focus/reduced-motion/phone; frames/audio for reels>
Verdict: <pass / pass with kept signs / not client-ready + why>
```

## Attribution

Own words throughout. Adapted concepts credited where they entered:

- Signs checklist and fix-pass order adapted from Unslop by Damir
  Sokolovsky (github.com/heydamir/unslop), CC BY 4.0, audited 2026-12-26;
  its scripts/story video/paid services not adopted.
- Floor, job-first shaping, app-screen and client-surface rules adapted
  from Hallmark v2.0.0 by Nutlope / Together AI (github.com/Nutlope/
  hallmark), MIT, audited 2026-12-26; themes/scripts/photos not adopted.
- Side-tab, icon-tile, aphoristic-cadence, repeated-text, hidden-at-rest,
  hover-shift, token-drift signs adapted from Impeccable by Paul Bakaus
  (github.com/pbakaus/impeccable), Apache-2.0, 2026-12-31; detector
  advisory-only as above.
- Show-don't-chart / needs-you colour / rearrange rules from a fix-AI-slop
  review, adopted 2026-12-30.
- Companion skills in this folder: `../humanise-voice/SKILL.md`,
  `../social-publishing-media-qa/SKILL.md`, `../brag-launch-clip/SKILL.md`
  (adapted from latent-spaces/brag, MIT).
