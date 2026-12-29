# Steadyblocks

Agent-ready, framework-agnostic UI components. Comfort-first tokens, accessible by contract, installed correctly by AI coding agents.

```tsx
import { Button } from "@steadyblocks/react";
```

## Packages

| Package | Purpose |
| --- | --- |
| `@steadyblocks/core` | Framework-neutral specs: states, ARIA, keyboard, agent rules |
| `@steadyblocks/tokens` | Theme token combinations (CSS variables, Tailwind, JSON) |
| `@steadyblocks/react` | React adapter |
| `@steadyblocks/vue` | Vue 3 adapter |
| `@steadyblocks/react-native` | React Native adapter (Pressable/TextInput/View, Appearance themes) |
| `@steadyblocks/cli` | `steadyblocks init/add/list` — framework detection, `steadyblocks.json`, exact install/import steps |
| `@steadyblocks/mcp` | MCP server (stdio) for AI coding agents: detect/list/get/install-plan/a11y-check tools |

Status: pre-release. Nothing is published to npm yet, so `npx steadyblocks` does not resolve until the first publish; in-repo, use the built bins (`node packages/cli/dist/index.js`, `node packages/mcp/dist/index.js`).

## CLI + MCP

```console
$ steadyblocks init --palette harbour --mode dark   # detects framework, writes steadyblocks.json
$ steadyblocks add button                               # prints install/import/CSS steps, records the component
$ steadyblocks list                                     # components × framework availability
```

The CLI prints steps instead of running installs or editing source; the MCP
server returns the same plans to coding agents (`detect_framework`,
`list_components`, `get_component`, `get_tokens`, `install_component`,
`check_accessibility`). `migration_plan` / `upgrade_diff` (and
`steadyblocks migrate`) are not implemented yet and say so. See `docs/cli.md`
and `docs/mcp.md`.

## Components (implemented): 66 of 66 — Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, Radio Group, Alert, Accordion, Collapsible, Tabs, Toggle, Aspect Ratio, Breadcrumb, Button Group, Kbd, Typography, Popover, Tooltip, Hover Card, Sheet, Drawer, Field, Input Group, Input OTP, Native Select, Slider, Dropdown Menu, Select, Table, Pagination, Scroll Area, Alert Dialog, Context Menu, Menubar, Navigation Menu, Toggle Group, Attachment, Bubble, Message, Message Scroller, Trace, Empty, Item, Marker, Direction, Toast, Calendar, Carousel, Combobox, Command, Resizable, Chart, Code Block, Data Table, Date Picker, Questionnaire, Sidebar — in React, Vue and React Native

Button, Input, Dialog, Card, the display primitives (Badge, Avatar, Separator, Skeleton, Spinner, Progress), the form primitives (Label, Textarea, Checkbox, Switch, Radio Group), the disclosure primitives (Alert, Accordion, Collapsible, Tabs, Toggle) the layout primitives (Aspect Ratio, Breadcrumb, Button Group, Kbd, Typography), the overlay primitives (Popover, Tooltip, Hover Card, Sheet, Drawer) the advanced form primitives (Field, Input Group, Input OTP, Native Select, Slider) the data/navigation primitives (Dropdown Menu, Select, Table, Pagination, Scroll Area) and the navigation primitives (Alert Dialog, Context Menu, Menubar, Navigation Menu, Toggle Group) the agent/chat primitives (Attachment, Bubble, Message, Message Scroller, Trace) the feedback primitives (Empty, Item, Marker, Direction, Toast) the advanced inputs (Calendar, Carousel, Combobox, Command, Resizable) and the final components (Chart, Code Block, Data Table, Date Picker, Questionnaire, Sidebar) ship in React, Vue and React Native from the package root, driven by 4 curated comfort palettes (Level/Harbour/Graphite/Kiln) × light/dark semantic tokens (12 deprecated/alias palettes still resolve; docs/theming.md, receipts docs/contrast-receipts.md). Density, motion and text size are wired into component CSS and gated in CI (`pnpm check:comfort-css`):


```tsx
import { Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, AlertTitle, AlertDescription, Accordion, AccordionItem, AccordionTrigger, AccordionContent, Collapsible, CollapsibleTrigger, CollapsibleContent, Tabs, TabsList, TabsTrigger, TabsContent, Toggle, AspectRatio, Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis, ButtonGroup, ButtonGroupSeparator, Kbd, KbdGroup, Typography, Popover, PopoverTrigger, PopoverContent, PopoverClose, Tooltip, TooltipTrigger, TooltipContent, HoverCard, HoverCardTrigger, HoverCardContent, Sheet, SheetTrigger, SheetContent, SheetClose, Drawer, DrawerTrigger, DrawerContent, DrawerClose, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, Select, Table, TableCaption, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarLabel, MenubarSeparator, MenubarShortcut, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, EmptyAction, Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, Marker, Direction, DirectionProvider, useDirection, Toast, ToastViewport, ToastProvider, useToast, Calendar, Carousel, Combobox, Command, Resizable, ResizablePanelGroup, Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
import "@steadyblocks/tokens/input.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/card.css";
import "@steadyblocks/tokens/display.css";
import "@steadyblocks/tokens/form.css";
import "@steadyblocks/tokens/disclosure.css";
import "@steadyblocks/tokens/layout.css";
import "@steadyblocks/tokens/overlay.css";
import "@steadyblocks/tokens/form-advanced.css";
import "@steadyblocks/tokens/data.css";
import "@steadyblocks/tokens/navigation.css";
import "@steadyblocks/tokens/agent-chat.css";
import "@steadyblocks/tokens/feedback.css";
import "@steadyblocks/tokens/advanced-inputs.css";
import "@steadyblocks/tokens/final-components.css";
```

Set `data-sb-palette` / `data-sb-mode` on `<html>` to theme. See `docs/components/` (button, input, dialog, card, badge, avatar, separator, skeleton, spinner, progress, label, textarea, checkbox, switch, radio-group, alert, accordion, collapsible, tabs, toggle, aspect-ratio, breadcrumb, button-group, kbd, typography, popover, tooltip, hover-card, sheet, drawer, field, input-group, input-otp, native-select, slider, dropdown-menu, select, table, pagination, scroll-area, alert-dialog, context-menu, menubar, navigation-menu, toggle-group, attachment, bubble, message, message-scroller, trace, empty, item, marker, direction, toast, calendar, carousel, combobox, command, resizable, chart, code-block, data-table, date-picker, questionnaire, sidebar). Display primitives share `display.css`, form primitives share `form.css`, disclosure primitives share `disclosure.css`, layout primitives share `layout.css`, overlay primitives share `overlay.css`, advanced form primitives share `form-advanced.css` data/navigation primitives share `data.css`, navigation primitives share `navigation.css` agent/chat primitives share `agent-chat.css` feedback primitives share `feedback.css` advanced inputs share `advanced-inputs.css` and final components share `final-components.css` on web.

Storybook: `pnpm storybook:react` (6006) / `pnpm storybook:vue` (6007); `pnpm build-storybook` builds both static sites.

React Native: `import { SteadyblocksProvider, Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, AlertTitle, AlertDescription, Accordion, AccordionItem, AccordionTrigger, AccordionContent, Collapsible, CollapsibleTrigger, CollapsibleContent, Tabs, TabsList, TabsTrigger, TabsContent, Toggle, AspectRatio, Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis, ButtonGroup, ButtonGroupSeparator, Kbd, KbdGroup, Typography, Popover, PopoverTrigger, PopoverContent, PopoverClose, Tooltip, TooltipTrigger, TooltipContent, HoverCard, HoverCardTrigger, HoverCardContent, Sheet, SheetTrigger, SheetContent, SheetClose, Drawer, DrawerTrigger, DrawerContent, DrawerClose, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, Select, Table, TableCaption, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarLabel, MenubarSeparator, MenubarShortcut, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, EmptyAction, Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, Marker, Direction, DirectionProvider, useDirection, Toast, ToastViewport, ToastProvider, useToast, Calendar, Carousel, Combobox, Command, Resizable, ResizablePanelGroup, Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar } from "@steadyblocks/react-native"` — no CSS imports; `mode="system"` follows OS Appearance. See `docs/react-native.md`.

## Docs site

`apps/docs` is the client/user-facing documentation website: home, getting
started (CLI + MCP), theming, component pages with live demos, React Native,
accessibility, and agents/MCP. It is a zero-dependency static site generator
(Node standard library only) driven by `registry/registry.json` and the real
token/component CSS, so availability, palettes and demos cannot drift from the
packages. `pnpm docs:build` emits static HTML to `apps/docs/dist/` (content
works without JavaScript; JS only enhances the palette/mode switcher and the
overlay demos); `pnpm docs:dev` builds and serves it on
http://localhost:4321.

## Release gate (pre-publish audit + versioning)

Nothing is published yet (registry and packages at `0.0.0`, 66 of 66
components). Before any publish, run the multi-phase pre-publish audit —
TypeScript, security, quality, accessibility, bundle, API, docs, tests and
cross-framework parity over every registry component:

```console
$ pnpm audit:prepublish        # exits non-zero on any unwaived FAIL
$ pnpm test:coverage           # builds, runs every node:test suite under c8, enforces thresholds
$ pnpm release -- --bump minor # dry-run by default: prints the plan, changes nothing
```

Coverage is c8 over the built `packages/*/dist` JS the tests actually import
(plus `apps/docs/src/*.mjs` and `scripts/*.mjs`), configured in `.c8rc.json`
with `all: true` so files no test loads count as uncovered instead of
vanishing from the report; the generated CLI registry is excluded. Thresholds
are ratchet floors from the measured baseline (74.38% lines/statements,
76.20% branches, 63.58% functions at 66 of 66), set just below it — lines 74,
statements 74, branches 75, functions 63 — and only move up as coverage
improves. The low function/line numbers are mostly the React Native component
files, which plain-Node tests do not import (they cover the pure `logic.js`
layer; on-device rendering is preview-gated), so do not read the total as
"every adapter is exercised".

Lint is real ESLint (flat config in `eslint.config.mjs`, typescript-eslint
plus react-hooks for the React adapters): `pnpm lint` runs it per workspace
package via Turbo, and the audit fails if any package regresses to a
placeholder or drops the config/dependencies.
Versioning is one shared semver across the registry and all packages (no
changesets); a real release (`--execute`) requires the audit to pass, a
clean tree on `main`, and creates a local annotated tag — it never
publishes or pushes. Publishing is a manual, explicit step. Full gate,
phase table and honest limits: [docs/release.md](docs/release.md).
