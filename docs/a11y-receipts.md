# Accessibility receipts

Status: **not run yet.** This file is the release gate checklist, not a
result. A cell becomes a receipt only when it names the date, the tool
and version (axe) or screen reader + browser/OS, and the outcome.
"Pass" without those three is not a receipt and must not be published
as one. Plan and protocol: docs/release.md, "Accessibility receipts
gate".

Gate for the next release: every component below has an axe receipt
(Storybook story, light + dark, zero serious/critical violations or a
linked issue per violation) and a screen-reader receipt (VoiceOver +
Safari or NVDA + Chrome on web; TalkBack on React Native for the
native equivalents). Keyboard-only traversal is part of the
screen-reader pass, not a separate claim.

| Component | axe (date · tool/version · result) | Screen reader (date · reader/browser · result) |
| --- | --- | --- |
| button | not run | not run |
| input | not run | not run |
| dialog | not run | not run |
| card | not run | not run |
| badge | not run | not run |
| avatar | not run | not run |
| separator | not run | not run |
| skeleton | not run | not run |
| spinner | not run | not run |
| progress | not run | not run |
| label | not run | not run |
| textarea | not run | not run |
| checkbox | not run | not run |
| switch | not run | not run |
| radio-group | not run | not run |
| alert | not run | not run |
| accordion | not run | not run |
| collapsible | not run | not run |
| tabs | not run | not run |
| toggle | not run | not run |
| aspect-ratio | not run | not run |
| breadcrumb | not run | not run |
| button-group | not run | not run |
| kbd | not run | not run |
| typography | not run | not run |
| icon | not run | not run |
| popover | not run | not run |
| tooltip | not run | not run |
| hover-card | not run | not run |
| sheet | not run | not run |
| drawer | not run | not run |
| field | not run | not run |
| input-group | not run | not run |
| input-otp | not run | not run |
| native-select | not run | not run |
| slider | not run | not run |
| dropdown-menu | not run | not run |
| select | not run | not run |
| table | not run | not run |
| pagination | not run | not run |
| scroll-area | not run | not run |
| alert-dialog | not run | not run |
| context-menu | not run | not run |
| menubar | not run | not run |
| navigation-menu | not run | not run |
| toggle-group | not run | not run |
| attachment | not run | not run |
| bubble | not run | not run |
| message | not run | not run |
| message-scroller | not run | not run |
| trace | not run | not run |
| empty | not run | not run |
| item | not run | not run |
| marker | not run | not run |
| direction | not run | not run |
| toast | not run | not run |
| calendar | not run | not run |
| carousel | not run | not run |
| combobox | not run | not run |
| command | not run | not run |
| resizable | not run | not run |
| chart | not run | not run |
| code-block | not run | not run |
| data-table | not run | not run |
| date-picker | not run | not run |
| questionnaire | not run | not run |
| sidebar | not run | not run |
