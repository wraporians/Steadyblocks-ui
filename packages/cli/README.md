# @wrapcraft/cli

Wrapcraft CLI: `wrapcraft init/add/list` — detects your framework, writes `wrapcraft.json`, and prints the exact install/import/CSS steps. It never installs packages or edits your source.

Status: pre-release. This package is not published to npm yet; the install
and import shapes below are the intended first-release API. See the
[Wrapcraft repository](https://github.com/wraporians/Wrapcraft) for the
full component list (66 of 66), theming and release docs.

Published form (once released): `npx @wrapcraft/cli init` — always the
scoped package name, never `npx wrapcraft`. `wrapcraft` is the bin name
inside `@wrapcraft/cli`:

```console
$ wrapcraft init
$ wrapcraft add button
$ wrapcraft list
```

`wrapcraft migrate` is not implemented yet. Requires Node >=18.

Licence: MIT (see `LICENSE` in this package).
