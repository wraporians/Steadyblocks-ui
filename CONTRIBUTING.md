# Contributing

1. Fork, branch from `main`, keep PRs small and single-purpose.
2. Every component ships with: core spec, states, keyboard/ARIA contract, agent rules, story, tests.
3. Docs update in the same PR as code. Never later.
4. Run `pnpm lint && pnpm typecheck && pnpm test` before requesting review.
5. Adapter parity: a component is not done until its spec passes in each shipped adapter.
6. Before any publish, run the pre-publish audit gate: `pnpm audit:prepublish`
   (nine phases over every registry component; see docs/release.md). It exits
   non-zero on any unwaived FAIL — including the current placeholder lint,
   which is a publish blocker until a real linter is wired or explicitly
   waived. Releases are dry-run first (`pnpm release -- --bump minor` changes
   nothing); a real release is an explicit manual step and never publishes
   or pushes automatically.
