# Contributing

1. Fork, branch from `main`, keep PRs small and single-purpose.
2. Every component ships with: core spec, states, keyboard/ARIA contract, agent rules, story, tests.
3. Docs update in the same PR as code. Never later.
4. Run `pnpm lint && pnpm typecheck && pnpm test` before requesting review.
5. Adapter parity: a component is not done until its spec passes in each shipped adapter.
