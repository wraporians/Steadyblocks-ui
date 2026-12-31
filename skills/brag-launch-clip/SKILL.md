---
name: brag-launch-clip
description: Produce a 15-25s launch promo clip for a public project — plan first, real product UI, verified claims, silent master, contact-sheet QA, owner approval before posting.
---

# Brag launch clip
Adapted in our own words from latent-spaces/brag (github.com/latent-spaces/brag), MIT licence, copyright Shunit Haviv Hakimi; audited and trialled 2026-12-30. Subordinate to anti-slop-ui-ux and the account owner's approval rules. Bundled music/SFX and tone presets chaotic/yc-parody/cinematic are deliberately not adopted.

Use for a 15-25s launch promo of a public/sanitised project. Never client, employer or private code; never secrets, internal URLs, customer names or real people-data in frames or caption — placeholder records only.

Workflow:
1. Inspect public project material only. Verify every claim (version, counts, platforms) against a live source before writing copy. No invented users, downloads or metrics.
2. Write plan first: hook in first 2s, reveal, 2-3 highlights, outro. Scene durations sum to target. Readable holds: short label ~0.8s settled, sentence ~0.3s/word. At least one scene shows real product UI/copy. No generic SaaS language; claim once each.
3. Tone polished or deadpan only. Product identity tokens, sans+mono, no gradient/glass/pills/card-grid template tells.
4. Compose as Hyperframes HTML (pinned hyperframes CLI, local GSAP, no CDN at render). Telemetry off before any run: HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1, verify `hyperframes telemetry status` shows disabled. Skip skill auto-install (HYPERFRAMES_SKIP_SKILLS=1).
5. Audio: silent master by default; the owner adds platform library music in-app. Bundled brag tracks are CC BY 4.0 (Sascha Ende) — only with credit line in caption.
6. Gate: `hyperframes check` passes (fix first-frame-empty, dead-stretch, contrast), snapshot contact sheet read before render, poster frame picked, share copy humanised in the author's voice (see ../humanise-voice/SKILL.md).
7. Nothing posts without the account owner's approval of final cut + exact caption.

