# Contributing

1. Fork, branch from `main`, keep PRs small and single-purpose.
2. Every component ships with: core spec, states, keyboard/ARIA contract, agent rules, story, tests.
3. Docs update in the same PR as code. Never later.
4. Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:coverage` before requesting review.
   Coverage (c8, `.c8rc.json`) is a ratchet: thresholds sit just below the
   measured baseline and only move up. If your change drops coverage below a
   threshold, add tests — do not lower the threshold to make it pass.
5. Adapter parity: a component is not done until its spec passes in each shipped adapter.
   A batch is not done until registry count, README/llms.txt/AGENTS.md, CLI/MCP
   notes and accessibility rules, docs pages + docs-site demos and stories all
   land in the same PR (the pre-publish audit checks this parity).
6. Before any publish, run the pre-publish audit gate: `pnpm audit:prepublish`
   (nine phases over every registry component; see docs/release.md). It exits
   non-zero on any unwaived FAIL. Lint is real ESLint (flat config at the
   repo root, `pnpm lint` per package via Turbo); do not regress any package
   to a placeholder lint script. Releases are dry-run first (`pnpm release -- --bump minor` changes
   nothing); a real release is an explicit manual step and never publishes
   or pushes automatically.
