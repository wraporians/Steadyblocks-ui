# Skills

Reusable agent skills for working on Steadyblocks and on public surfaces
around it. Each skill is one `SKILL.md` with `name`/`description`
frontmatter, instructions only — no scripts, no hooks, no network calls,
no keys. Copy a folder into any agent skills directory that reads
`SKILL.md` files, or point an agent at the file directly.

These are the public, generic versions. Personal overlays (account-specific
formats, private project names, contact rules) stay out of this repo; where
a skill says "the maintainer" or "the account owner", apply your own
project's equivalent.

## Rank order

When rules conflict, higher wins and the stricter rule wins:

1. The maintainer's direct instruction and any approved blueprint or locked
   design system (exact visual spec, not inspiration).
2. [`guardrails.md`](guardrails.md) — the standing rule set for LLMs in
   this repo.
3. [`anti-slop-ui-ux`](anti-slop-ui-ux/SKILL.md) — UI/UX rules.
4. [`unslop`](unslop/SKILL.md) — checklists and passes across UI, copy,
   video and claims; references anti-slop-ui-ux, does not replace it.
5. The task skills below.
6. Any external template or skill — reference only until audited with
   [`external-skill-adoption`](external-skill-adoption/SKILL.md).

## Index

| Skill | Use it when |
| --- | --- |
| [`guardrails.md`](guardrails.md) | Always: standing rules for any LLM working in or on this repo |
| [`unslop`](unslop/SKILL.md) | Before shipping any public surface, post, caption, README, dashboard or launch clip; auditing work that feels generated |
| [`anti-slop-ui-ux`](anti-slop-ui-ux/SKILL.md) | Building or changing any website, docs page or product UI |
| [`humanise-voice`](humanise-voice/SKILL.md) | Writing public copy in the author's voice |
| [`verified-codebase-changes`](verified-codebase-changes/SKILL.md) | Changing and shipping code in reviewable pull requests |
| [`external-skill-adoption`](external-skill-adoption/SKILL.md) | Reviewing an external skill, template or repo someone recommends |
| [`brag-launch-clip`](brag-launch-clip/SKILL.md) | Producing a short launch promo clip for a public project |
| [`social-publishing-media-qa`](social-publishing-media-qa/SKILL.md) | Presenting, scheduling or publishing generated/edited media |

## Keeping them true

- A skill changes in the same PR as the rule it describes. Docs never lag.
- Adapted concepts keep their attribution in the file (source + licence);
  the wording is our own.
- A new skill earns its file by surviving real use first. Prefer extending
  an existing skill over a near-duplicate.
- No personal or private specifics in this folder: no account handles,
  private project or client names, contact details, or internal status
  language. Genericise, or keep it in a private overlay.
