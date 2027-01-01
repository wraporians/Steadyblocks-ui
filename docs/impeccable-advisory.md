# Impeccable advisory detector

Advisory CI dogfood of [Impeccable](https://github.com/pbakaus/impeccable)
(Apache-2.0), pinned `impeccable@4.13.22`, telemetry off
(`DO_NOT_TRACK`, `IMPECCABLE_NO_TELEMETRY`, `IMPECCABLE_NO_UPDATE_CHECK`,
`IMPECCABLE_OFFLINE`). Workflow: `.github/workflows/impeccable.yml`.
It scans `apps/site/src` and `apps/site/index.html`, uploads JSON + SARIF
artifacts, and never blocks a merge (`continue-on-error`).

Why advisory: the detector checks how a page looks, never whether its claims
are true, and its false-positive rate on this codebase is still being
measured. Promote to a required check only after that rate is known.

## Ignores (`.impeccable/config.json`), with reasons

- `overused-font` (rule): a font flagged only for being common is fashion,
  not a defect. Brand font choice stands.
- `cream-palette` / `hard-offset-shadow` (value `*`, scoped to
  `apps/site/src/examples/**`): the roadmapped Clay and Brutal presets use
  these deliberately, gated by AA receipts. Narrow or remove when the
  presets land; never widen to a blanket disable.
- `cramped-padding` (value `*`, scoped to `**/playground-rebuild.html`):
  verified false positive 2026-12-31 — padding via CSS variable plus a
  `:first-child` pairing the scanner does not resolve.

New ignores need a written reason in the config and a line here.
