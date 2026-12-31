---
name: verified-codebase-changes
description: Audit, change and ship a codebase in reviewable pull requests — verify external claims, run every workflow command uncached on the exact branch head before push, conventional branches/commits, docs in the same PR, dogfood examples, release with provenance.
---

# Verified Codebase Changes

## Audit before changing

- Read the repository instructions, package scripts, lockfiles, deployment config and environment example before planning the change. Ground every claim in files you opened, with paths the user can check.

- Inventory what must survive the change before touching it. Cover analytics and tracing identifiers, environment variable names, domains, feature flags and kill switches, and say which of them live only in a hosting dashboard rather than the repository.

- Name what the code actually does when a feature label overclaims it. A deterministic template with keyword matching is not an LLM or retrieval system, and a chunked complete answer is not token streaming.

- Treat an approved blueprint, mockup or screenshot as a visual specification, not inspiration. Extract fonts, type scale, colour and spacing tokens, exact copy, section order, alignment and component states into a gap list before coding. When the user asks for an audit first, wait for approval and do not start the implementation on an unapproved gap list.

- Stop implementation and finalise the plan first when the direction itself is messy or the user says so, for example a theming or configuration design with several plausible shapes. Define every term in the plan in plain words, such as whether export means a file, a copy and paste snippet or a saved setting, prefer consuming configuration the user already has, such as a framework theme config, over inventing a new palette format, and state how accessibility is validated, with contrast, focus and status checks that fail with exact fixes. No code until the user approves that plan.

## Check external findings before acting

- Treat an audit, review or context summary the user pastes from another tool as claims to verify, not findings to implement. Check each concrete claim against the live surface and the code, and classify it as reproduced, not reproduced or inferred without measurement.

- Separate what a reviewer observed from what it could not. A text fetch does not establish layout, contrast, focus, performance or click through flows, and targets the site states are not measurements until someone runs them. Merge overlapping findings into one list with the strongest evidence each, raise priority only for independently observed repeats, and label subjective concerns beside testable defects.

- Look beyond the surface the reviewer checked when a finding is about exposure. A term or contact detail removed from the main site can still live on profile pages, project listings and older public repositories, and those surfaces need the same sweep before any announcement. On a profile or project entry, check attached media titles, thumbnail text, link targets and downloadable files as well as the visible description, since the leak can sit in the attachment while the text reads clean. When the user reports a fix on a surface only they can edit, read that surface back before calling it fixed, and say when the view available is signed in rather than the public one.

- Let the user's correction win over an imported summary. Record only what the user confirms, keep internal client, project and people detail from an import out of public copy, and check proper names and acronyms against an authoritative source.

## Reuse ladder before writing code

Adapted in our own words from Ponytail (github.com/DietrichGebert/ponytail, MIT), audited 2026-12-26. Its hooks, session logging and PR-opening behaviour are not adopted.

- Before implementing, walk this ladder top-down and stop at the first rung that genuinely holds: (1) does this need to exist at all, or can the request be met by deleting/configuring what is there. (2) is it already in the codebase, an existing component, hook, utility or pattern to reuse or extend. (3) does the language/framework standard library cover it. (4) does the native platform cover it (native input types, browser APIs, CSS) before hand-rolling. (5) does an already-installed dependency cover it. (6) can it be one clear line or a small composition of the above. (7) only then write the minimum new code that works.

- Name the rung chosen in the pull request description as a receipt line, with what was reused instead of written, for example "Ladder: rung 4, native `type=date` inside the existing Input, no date-picker built". At rung 7, say which higher rungs were checked and why they did not hold.

- The ladder cuts scope, never quality gates. It never skips tests, same-branch documentation, accessibility, validation, error handling or security checks, and a reused component still gets its story and states verified. Prefer extending an existing component over a near-duplicate, and name the gap a new component fills.

## Name branches and commits by the repository rules

- Read the branch naming rule and commit lint configuration before creating a branch or writing a commit message, not after the pull request opens. Use conventional prefixes such as `feat/`, `fix/`, `perf/`, `docs/`, `chore/`, `refactor/` and `test/`, and never prefix a branch with the name of the agent or tool that wrote it.

- Write conventional commit messages that pass the repository commit lint rules for type, scope and subject length, and run the linter on the message when one is configured. A branch or commit renamed after review starts costs a new pull request and loses the review thread, so get both right before the first push.

## Sign commits so the host verifies them

- Separate three different states and name which one is being claimed: a commit carries a signature, the signature verifies locally, and the code host marks it Verified. The third needs host setup the first two do not, so a signed history can still read Unverified everywhere.

- For SSH signing on GitHub, the same public key must be added as a Signing Key, which is a separate entry from an Authentication Key, and the committer email on the commits must be a verified email on the account. Adding the signing key marks existing signed commits Verified without rewriting them again, so do the host setup before any history rewrite and check one commit first.

- Configure `gpg.ssh.allowedSignersFile` before asking git to verify SSH signatures locally, or verification errors on every commit and proves nothing either way. Report the signed count against the total commit count from a verification command that actually ran, not from the signing script exit status.

- Treat signing the entire history as a history rewrite, not a script run. It changes every commit hash, closes or strands open pull requests, and forces every clone and open branch to rebase. Agree the scope first, keep a backup branch, list the open pull requests it will affect, and plan the force push with lease and the branch recreation before running anything. Signing only new commits is the cheaper default when the user has not asked for all history.

- Make handed-over scripts runnable as delivered. Set the executable bit or give the interpreter invocation, state the working directory, and have the script print how many commits it signed and how many it skipped, including merge commits, so a partial result is visible in its own output rather than discovered on the host.

## Build in a real checkout

- Work in a local checkout whenever the change must compile. Assembling files through an API defers type and build errors to the user after merging.

- Use the package manager the committed lockfile implies. Flag competing lockfiles instead of adding another, and regenerate the lockfile in the same change whenever dependencies change.

- Extract components the pages actually import. Inventory components in use against stories that exist, since a showcase of token examples does not prove pages are built from it.

- Update the documentation in the same branch as the code. Cover the README, docs folder, environment example and architecture or agent notes wherever behavior, configuration or deployment changed, and never leave documentation for a later pull request.

- Keep secret values out of code, documentation and reports. Document environment variable names and shapes in the example file, and verify presence on a deployment without printing values.

## Keep parallel pull requests current

- Record the base branch and commit when preparing work in parallel with other pull requests. Before pushing, fetch the latest default branch and re-diff the prepared files against it, because files assembled from an older snapshot can reintroduce removed terms, drop analytics or integrations and revert fixes that landed meanwhile. When fixing a pull request from continuous integration failures, fetch that branch at its exact head commit and work on that tree, not a local prepared copy, and check the failing run head commit before diagnosing it, since a stale local tree and a pre-fix run each manufacture failures that are not in the branch.

- Reconcile regressions before push and rerun the sweep, inventory and build checks on the reconciled files.

- Verify the base branch of each pull request before it merges, and retarget or rebase a stacked child when its parent merges. A pull request merged into a feature branch has not landed on the default branch, whatever its merged status says.

- Give a merge order one pull request at a time, listing each base branch. Re-check the remaining pull requests for base, mergeable state and conflicts after every merge before naming the next one, since a batch merge instruction goes stale the moment the first one lands and the user then finds the conflict.

- Confirm after merging that the merge commit is reachable from the default branch, or that the changed files are present there, before saying the work has landed. Treat an unexpectedly large diff against the default branch as a sign the base has drifted and explain it in the pull request body.

## Verify before calling it ready

- Treat verification as a pre-push gate, not a pre-merge hope. Read the workflow files, list every command continuous integration will run, install dependencies in a clean checkout of the exact branch head tree, and run that exact list before pushing, uncached or forced where the task runner caches. Cover typechecking, linting, tests and the production build, plus the storybook or documentation build when those files changed. Report the head commit, each command, the task count and that the run was uncached. A single package passing, or a cached task passing, does not prove the branch passes, and when any workflow command was not run, say which one and do not push or call the change ready on the strength of the commands that did run. No blind commits means the user never becomes the continuous integration detector.

- When appending a block to a large existing file, check what the file already imports and declares before adding imports of your own, and grep the whole repository for duplicate imports of the names you touched. A duplicate identifier in one package fails every pull request stacked on it.

- Check story and test files fall inside typecheck and build configuration. A story failing only under the deployment build is still a failed build. Where several framework packages publish the same component set, check export parity across their package entry points, since a story importing a component one package does not export fails only that package typecheck and reads as a surprise in continuous integration.

- Sweep every consumer when an export is removed, renamed or moved, across packages, stories, examples, documentation and any consuming application in or beside the repository, and run that consuming application production build, not only the library typecheck. A removed hook or component export breaks the consumer build on the deployment platform while the library itself still passes.

- Verify preview deployment as its own configuration, separate from production. Check the preview command, the config file location the hosting platform reads, and any preview-only block or settings the platform requires, since previews do not inherit production settings on every platform. A pull request labelled preview gated whose preview cannot start has no gate at all, and a merged pull request with a still failing preview is reported as exactly that.

- Fix every failure those checks surface and rerun the full list before opening the pull request or calling it ready. Base ready status only on checks that passed.

- Label the pull request as preview gated rather than ready to merge when a check genuinely cannot run locally. Name the exact preview or command that must pass first, and do not invite the user to merge ahead of it.

- Compare screenshots of the result and the blueprint side by side at the same viewport before claiming visual parity. Check fonts, tokens, copy, order, spacing and alignment, since matching section names on an old visual shell is not parity.

- Read the final diff back before presenting it. Confirm the documentation, lockfile and configuration changes are present and that no unrelated files or dropped integrations slipped in.

- List the new or changed components in the diff against the stories in the same pull request. Give each one an enhanced story in that pull request covering its variants, states and themes, plus empty, loading and error states where they exist.

- Check interactive states in both themes, not only the default state. Cover hover, focus visible, focus within, active, disabled and forced colours, confirm text stays readable above any hover wash, and confirm one clear focus ring rather than stacked borders and rings. Passing default contrast numbers does not prove the result is comfortable to look at.

- Read back any external artifact the change cites before stating it as fact in a pull request body or report. Confirm an issue comment, claim or assignment is actually visible on the issue, since a recorded intention to post it is not the posted artifact.

- Inventory every entry point to a changed flow and verify each one, not only the main path. A modal, download, booking or contact change that lands in the header and hero can still be missing from a tool page, footer, direct link or machine readable file, and the user should not be the one to find the gap.

## Dogfood examples and documentation as a user

- Render every documentation example with the actual themed component it documents, never a native or unthemed stand-in. An example built from plain buttons proves nothing about the component and reads as unfinished to the first user who opens it. Where an example triggers the component, such as a notification, the triggered surface itself must be the real component in the active theme.

- Click through every variant in a grouped component page and confirm the live example and the shown code change together for each one. A group selector that swaps the heading while the example or code stays on the first variant is a broken page however clean the build is, and screenshot QA of the default variant alone cannot see it.

- Give a multi-framework library one persistent framework choice across the whole documentation site. Selecting a framework once switches install commands, imports and example code on every page until the user changes it, so the library never presents as single-framework by default and nobody copies the wrong import from a later page. Verify the choice survives navigation between component pages.

- Screenshot documentation pages at full width before calling them done and check spacing, alignment and width use, not only that content renders. Over-spaced text, unused page width and left-aligned labels in centred cells are defects the user should not be the first to report.

- Audit a component registry against the patterns real applications need before claiming completeness, including timed notifications and text editing, and state which essentials are missing and when they are planned. A long registry count does not answer whether the must-have components exist.

## Calibrate a code review agent before it blocks

- Ship a code review agent advisory only first, on changed lines, and dogfood it on the home repository. Promote a rule to blocking only after its false positive rate is measured on real pull requests, since a reviewer that cries wolf on its own codebase will be ignored everywhere else.

- Scope each rule by path and context before tuning its wording. Synchronous input and output in tests, scripts and startup code, effect cleanup warnings inside test files, and index keys over static, never-reordered data such as icon path arrays are the usual false positives, and each needs an exemption or a narrower trigger rather than a warning the author must dismiss by hand.

- Cover the categories a merge gate is for, accessibility, performance, security and possible regression against the change, and give every warning a concrete fix. Report errors and warnings separately, name that advisory checks never block, and when the user pastes warnings back, classify each as true positive, false positive or needs context and tune the rule in the same change.

## Sweep renamed or anonymised terms

- Build the banned term list before editing when a client, product or project must be anonymised or renamed. Cover the name, codenames, old slug, abbreviations, team names, internal URLs and spelling variants, and check proper names and acronyms taken from voice notes against an authoritative source before publishing them. For a product rename, list every identifier form the old name takes, including PascalCase component and provider prefixes, hook and type names, package scope and import paths, CSS custom property and class prefixes, data attributes, and the strings tests and snapshots assert.

- Search the whole branch tree for those terms, not only the files the change edited or the source folders. Cover homepage and hero data, agent prompts, knowledge and compose layers, metadata, sitemap and llms files, stories, tests, fixtures, snapshots, stylesheets, documentation demos, licence and security files, install commands and file names, with case-insensitive matching and hyphen, underscore and concatenated slug variants. Report the grep pattern, the exclusions and the zero result, with any deliberate survivor such as a changelog entry or a repository URL that keeps the old name on the allowlist by name.

- After one continuous integration failure on a sweep, do not push a fix for the one package that failed. Re-run the whole-tree grep and every workflow command uncached, fix everything they surface, and push once. Package-at-a-time fixes against a partial tree repeat the failure in the next package and spend the user's runs finding what one full pass would have shown.

- Add a regression test or continuous integration grep that fails when a banned term returns, with any deliberate allowlist named explicitly. Run it as part of the checks before calling the pull request ready.

- State the scope of any clean claim, naming the terms and surfaces actually searched. Do not call a change leak free or invite a public announcement until the repository sweep passes and, after deployment, the live pages and any agent answers have been checked for the same terms.

## Set up repository security scanning

- Establish repository visibility, plan tier, who owns and can administer it, and the canonical package manager and lockfile before choosing scanners. Check current platform documentation for what that visibility and plan actually allow, since code scanning and security tab uploads that are free on a public repository can need a paid licence on a private one.

- Adapt the output route to what the plan supports instead of copying a public repository template. When a security tab upload is unavailable, keep the report as a downloadable workflow artifact and omit or replace the unsupported scanner, stating why in the pull request. Grant write permission for security events only when an upload that needs it will actually run, pin third party actions to a full commit identifier, and keep contents permission read only unless a step needs more.

- Keep the scanner setup pull request separate from fixing what it finds. Report first scan findings grouped by severity with file paths, say whether counts are vulnerable dependency entries or distinct advisories, name the lockfile audited, and name any scanner whose first result will only come from the workflow because it was not run locally.

- Resolve competing lockfiles before treating audit counts as a baseline. Pick the canonical one, remove the other in its own change, and label any cross check as such.

- Make a scanner that needs an external account or token manual or optional until the owner has configured it. Document the exact owner steps, invent no token, organisation or project key, and do not require that check in branch protection until it has run successfully. A setup pull request whose required checks pass is mergeable even with findings listed, while a permanently failing unconfigured job is not.

- Treat a secret exposed in code or logs found during the review as an urgent separate fix, not a line buried in the findings list. Remove the exposure, rotate the secret when logs may have been shared, and never reproduce its value in the report. Do not make that fix wait for the scanner setup to merge.

- Carry the same constraints into a prompt for another coding agent when the repository belongs to someone else or is not accessible here. Visibility, plan, canonical lockfile, unsupported uploads, optional unconfigured scanners and the separate secret fix all belong in the prompt, or it will rebuild the public template for the user to catch.

## Prepare a package release

- Audit every published unit before the first release, not a sample, in named phases: type errors, security, code smells, static analysis, build, tests, documentation and bundle size. Record which phase each failure belongs to.

- Keep the audit runnable as one command with a clear pass or fail result, and run it in the same change that adds a unit. A registry or component count is only as trustworthy as the audit that covers every entry in it.

- Write release scripts for major and minor versions that create the version tag and a release document by default. Dry run them first, and confirm a dry run publishes nothing, tags nothing and leaves the working tree clean.

- Hold the final batch and release work when the package name may still change. Renaming after scopes, imports and documentation are published turns one decision into a sweep across every consumer-facing surface.

- Judge the README as a first-time client would. Why this exists, install, a working usage example, theming or configuration, and honest limits come before any inventory, and every claim in it is checked against the code, since a false framework or feature claim and a wall of exported names read as junior work however complete the list is. Give each published package its own README, or its registry page ships blank.

- Keep one source of truth for the library and its site. A separate site repository that reimplements examples drifts from the packages and doubles every update, so prefer the site in the same monorepo consuming the published package versions pinned exactly as an outside user installs them. Dogfooding the published artifact proves the install, entry points and types a user gets, which workspace source imports cannot. Generate catalogue, example and agent-readable listings from the one registry or manifest rather than maintaining parallel lists.

- Plan versioning and migration before the first release, not at the first breaking change. State the version scheme and what minor and patch mean while the major version is zero, keep a changelog per published package, pin documentation to the version it describes, and write the upgrade path from one version to the next for both a human reader and an agent-readable surface. A user deciding whether to upgrade needs the changed, deprecated and removed list for their exact version pair.

- Publish through continuous integration with provenance where the registry supports it, using a trusted publisher or short-lived identity token, an environment protection rule with a required reviewer for the publish job, and a version tag as the trigger. Revoke any bootstrap token used for the first publish once trusted publishing works, and never leave a long-lived publish token as the standing route.

- Verify the release on the registry itself after publishing. Check every package page, its version, provenance attestation and README, then install the published versions into a scratch project and build against them. A green publish job does not prove the packages a user receives are complete.

- Classify an audit failure during release by where the vulnerable package sits. A moderate advisory in a development-only transitive dependency is a scheduled fix with the path named, not a reason to block or to force an untested override into the release, and a production dependency advisory is the opposite. Say which it is before recommending either way.

## Hand local proof steps to the user

- Confirm the layout on the user's machine before writing commands for it, asking for the working directory and a listing when the clone folder or download location is not established, and write paths against what they created rather than an assumed folder. Adapt a reproduction kit to that layout, generating imports for the real folder names, rather than asking them to rename or symlink a clone, and check version control status afterwards so helper files do not pollute the repository.

- Verify the attachment reached the user before giving extraction steps. Name the files the archive contains, ask for a listing that proves it landed, and keep a single file fallback ready for the one script that matters when an archive fails to download or open.

- Stamp each handed-over script with a version marker and make the first command print or grep that marker and the expected fixture. Do not start a before and after proof until the marker matches, so an older copy of the script cannot silently produce the evidence.

- Choose proof fixtures that cannot reveal the answer. A file name, URL or metadata that describes the expected result lets a model guess correctly without the fix, so use an opaque fixture, keep it identical across both runs, change only the commit and build between them, and treat the payload structure assertion as the decisive evidence over any generated description.

- Remind the user which terminal holds an exported variable, confirmed by presence or length, never by pasting its value.

- Give a complete runnable command, not the shape of one. Fill in every mandatory identifier already known from the work, such as a scanner project key and organisation, set the working directory explicitly, and pass identifiers as flags when a mounted container or another directory might not pick up the project properties file. A command that fails on a mandatory property the session already knew wastes the user's run.

- Install a command line tool through a route that puts it on the path, or invoke it as a module. A user site package install can succeed while its script lands in a bin folder that is not on the path, so prefer a package manager install, an isolated tool runner, or the module invocation, and state the path fix in the same message when the user site route is the only one.

- Keep local and continuous integration credentials separate when a tool supports both. A local run uses the user's own token, created for that purpose, and the pipeline token stays in the pipeline secret store, so either can be revoked without breaking the other. Never ask the user to paste either value into chat.

## Verify after merge and deploy

- Confirm the merged commit is the one the production deployment serves. Check live routes and content markers from the change rather than treating a merge or a green deployment alone as proof.

- Check counts and labels in live copy against the items actually rendered, such as a curated selection whose heading promises a number. A correct detail page does not prove the listing that links to it is complete.

- Keep inventory counts out of navigation and call-to-action labels unless the number itself is the proof, since a count in a browse label reads as a ceiling and goes stale. Make a detail page footer list or link the actual sibling items rather than a label that only repeats the total.

- Prove a provider-backed feature separately from its fallback. Confirm the effective model and endpoint shape and the presence of its environment variables, then elicit a response the local fallback could not have templated, and report plainly when the fallback answered instead.

- Test streaming, stop controls, rate limits and guardrails on the live feature when the change claims them. An enabled widget with a plausible answer does not establish any of them.

- Gate any temporary debug endpoint behind its own flag, return presence or length at most, and remind the user to disable it after testing.

- Report what you verified, what remains untested and which manual steps are left. When a blueprint exists, invite the user to compare the visual change against it and do not declare the visual gap closed before their verdict.


## Alternatives for better results

- Split a large rebuild into small phases, one pull request each, when the user merges quickly. A passing build per phase keeps failures attributable.
