# Code Review Agent — vendored dogfood copy

Diff-only deterministic review of the lines a PR changes: removed tests /
guards / accessibility attributes (regression), HTML sinks, `eval`, possible
hardcoded secrets (value withheld), missing `alt`, clickable divs,
await-in-loop, sync IO, heavy whole-library imports, index keys, missing
effect cleanup, stray `debugger`. Fourteen rules, Node standard library only,
no dependencies, no network unless the optional AI layer is configured.

This is a vendored copy of a prototype being dogfooded here before any
publish decision. It is not a published action and not part of the
Steadyblocks packages.

## How it runs here

`.github/workflows/code-review.yml` runs it on every pull request with
`fail-on: none`: **advisory only, it never blocks merge** and must not be
made a required check yet. It posts one summary comment (updated in place
via the `<!-- code-review-agent -->` marker) and writes the same report to
the job summary. The engine self-tests (`test/run-tests.js`) run first.

Promotion path, after measuring findings/PR and false-positive rate on real
PRs: set `fail-on: error`, then make the job a required status check.
Kill criterion: >30% false positives after tuning means an AST engine
before any blocking or publishing.

## Guardrails

- Deterministic findings are the only thing that can ever block; the
  optional BYOK AI layer only explains findings that already exist,
  is schema-checked against real rule ids, and never blocks or approves.
- The AI layer is off unless `REVIEW_AI_API_KEY` is set as a repo secret.
  Fork PRs never receive secrets, so they always run deterministic-only.
  Never switch this workflow to `pull_request_target` with a PR checkout.
- Diff text is treated as untrusted data in the AI prompt; secret-looking
  values are redacted before any AI call and never printed in findings.
- Permissions are `contents: read` + `pull-requests: write`. No pushes,
  no auto-fix commits; fix suggestions are text a human applies.

## Honest limits

Regex/line-based v0: false positives are expected (await-in-loop and
removed-guard are heuristics). Findings only cover changed lines, so this
complements CI and the pre-publish audit; it replaces neither.

Tuned from the first dogfood triage (5 warnings on the v0.2.0 release PR,
all false positives): `perf/sync-io` does not flag test or `scripts/`
files, and `react/effect-no-cleanup` does not flag tests, interface
declarations, object-property implementations, or subscriptions whose
cleanup (`removeEventListener` / `clearInterval` / returned `.remove()`)
is added in the same diff. Real listener/interval leaks and production
sync IO still flag; both directions are covered in `test/run-tests.js`.
