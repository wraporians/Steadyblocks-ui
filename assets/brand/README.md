# Steadyblocks brand assets — R3 course S

Adopted 2026-12-30, replacing the SB monogram. Blocky S built from masonry
courses: middle course Level blue `#1668C4` (cyan `#2DB4F2` on dark) with
bubble slot + centred dot, datum base with blue centre segment. Navy
`#16233A` courses on light, white on dark. Square corners, flat colour, no
gradient/glass/shadow. S = Steady, courses = blocks, bubble = level,
datum = baseline.

- `steadyblocks-mark-primary.svg` — icon-only, transparent (light surfaces)
- `steadyblocks-mark-reversed.svg` — icon-only on navy (dark surfaces)
- `steadyblocks-mark-mono-black.svg` / `-mono-white.svg`
- `steadyblocks-icon-currentcolor.svg` — single-colour, inherits text colour
- `steadyblocks-lockup-primary.svg` / `-reversed.svg` — mark + wordmark
  (live text, IBM Plex Sans, `steady` 600 / `blocks` 400; outline before print)
- `steadyblocks-og-template.svg` — 1200×630, editable text

Rules: clear space = datum height ÷ 4; minimum 24px (16px favicon variant
only); never recolour outside navy/Level blue/cyan/mono, stretch, round
terminals, add effects, or drop the datum, blue middle course or bubble.
Dark surfaces use the cyan middle course (Level blue on navy is 2.85:1).

Site header/favicon/og use the same geometry (`apps/site/src/ui.tsx`,
`apps/site/public/favicon.svg`, `logo.svg`). PNG favicon set, apple-touch
icon, OG PNG and the GitHub org avatar are rendered from these SVGs
manually — binary assets do not travel through the connector push.
