# Security Policy

Report vulnerabilities privately to the maintainers (do not open a public issue). Include reproduction steps and impact. We aim to acknowledge within 72 hours. Only the latest minor release receives security fixes pre-1.0.

## Built-in protections

- **Link safety:** every React/Vue anchor runs its `href` through core `safeHref` — an allowlist (relative URLs plus `http`, `https`, `mailto`, `tel`, `sms`). Scriptable schemes (`javascript:`, `data:`, `vbscript:`, …), including tab/newline/control-obfuscated forms, are dropped and the anchor renders without an `href`. `target="_blank"` anchors always get `rel="noopener noreferrer"` (merged with caller tokens), and Avatar images use `referrerPolicy="no-referrer"`.
- **Install-command safety:** the CLI/MCP `packageManager` input is allowlist-validated (`pnpm`, `npm`, `yarn`, `bun`) via `validatePackageManager` before it is interpolated into a printed install command; anything else is rejected with `unknown_package_manager`.
- **Scoped CLI:** the published form is `npx @steadyblocks/cli …`. Never `npx steadyblocks` — the unscoped name is not this project; `steadyblocks` is only the bin name inside `@steadyblocks/cli`.
