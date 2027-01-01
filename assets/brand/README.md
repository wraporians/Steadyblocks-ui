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
- `steadyblocks-favicon.svg` (+ `-reversed`, `-mono-black`, `-mono-white`,
  `-currentcolor`) — responsive small-size variant for 16/32px: bubble
  slot/dot dropped, datum thickened 5→8 units, datum gap widened 4→8.
  Full mark (with bubble) at 48px and above; apple-touch/PWA/avatar keep it.
- `steadyblocks-lockup-header-primary.svg` / `-reversed.svg` /
  `-mono-black.svg` / `-mono-white.svg` — mark + wordmark, **no descriptor;
  the default header lockup** at any size.
- `steadyblocks-lockup-primary.svg` / `-reversed.svg` — mark + wordmark +
  descriptor (`REACT · VUE · REACT NATIVE`); descriptor version only at
  lockup width ≥200px (OG, README, pitch), never header size.
  All lockup wordmarks are outlined paths (IBM Plex Sans `steady` 600 /
  `blocks` 400, descriptor IBM Plex Mono) — no live text, safe for
  print/partner use; PNG renders use real IBM Plex.
- `steadyblocks-og-template.svg` — 1200×630, editable text

Rules: clear space = one course height (14 units in the 96 viewBox) on all
sides; minimum sizes — favicon variant 16px, full mark 48px, header lockup
96px wide, descriptor lockup 200px wide; never recolour outside
navy/Level blue/cyan/mono, stretch, round terminals, add effects, or drop
the datum or blue middle course (bubble drops only in the favicon variant).
Dark surfaces use the cyan middle course (Level blue on navy is 2.85:1).

Site header/og use the full mark (`apps/site/src/ui.tsx`, `logo.svg`);
`apps/site/public/favicon.svg` uses the favicon variant geometry. PNG favicon set, apple-touch
icon, OG PNG and the GitHub org avatar are rendered from these SVGs
manually — binary assets do not travel through the connector push.
