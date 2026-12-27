# Changelog

## Unreleased

- Theme contract: status colours (danger/success/warning + on-*) are now in `ThemeTokens` for web and native (`getNativeTokens`/`dangerTokens` kept as deprecated aliases); spacing/radius/font-size scales exist as CSS variables; comfort axes density/motion/text-size via `data-wc-*` attributes and `getComfortTokens()`; palettes curated to 4 (comfort-sage, ocean-depth, slate-mono, terracotta) with the other 8 deprecated but still resolving. See docs/theming.md.

- Pre-release: nothing is published to npm yet. Registry is 60 of 66 components implemented (React/Vue; React Native all except Dialog).
- Advanced inputs: Calendar, Carousel, Combobox, Command, Resizable across React, Vue and React Native, with `advanced-inputs.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 55 → 60 of 66. Calendar is a keyboard grid over ISO dates; Command is a modal palette (optional Cmd/Ctrl+K); Resizable handles are separators with aria-valuenow.
- Feedback primitives: Empty, Item, Marker, Direction, Toast across React, Vue and React Native, with `feedback.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 50 → 55 of 66. Toast is a queued live-region stack (pause on hover/focus); Direction never calls I18nManager.forceRTL on React Native.
- Agent/chat primitives: Attachment, Bubble, Message, MessageScroller, Trace across React, Vue and React Native, with `agent-chat.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 45 → 50 of 66. MessageScroller is a role=log live region with scroll-to-latest; Trace is data-driven with expandable step detail.
- Navigation primitives: AlertDialog, ContextMenu, Menubar, NavigationMenu, ToggleGroup across React, Vue and React Native, with `navigation.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 40 → 45 of 66. AlertDialog renders a native Modal on React Native (plain Dialog is still not in RN).
- Data/navigation primitives: DropdownMenu, Select, Table, Pagination, ScrollArea across React, Vue and React Native, with `data.css`, CLI/MCP notes and accessibility rules, docs and stories. Registry 35 → 40 of 66.
- Real ESLint wired (flat config, typescript-eslint, react-hooks) replacing the placeholder `echo ok` lint in every workspace package; the pre-publish audit now expects it.
- Advanced form primitives: Field, InputGroup, InputOTP, NativeSelect, Slider across React, Vue and React Native, with `form-advanced.css`, CLI/MCP notes and accessibility rules, docs and stories.
- Pre-publish audit gate (`pnpm audit:prepublish`, nine phases) and release script (`pnpm release -- --bump minor`, dry-run by default) added. See docs/release.md. No version has been tagged or published by these scripts.
