# React Native adapter

`@steadyblocks/react-native` — same core specs and 4 curated comfort palettes as web, mapped to native primitives. No DOM, no CSS: tokens are plain JS values, styling is `StyleSheet`, accessibility uses RN props (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`, `accessibilityHint`) instead of ARIA.

```tsx
import { SteadyblocksProvider, Button, Input, Dialog, Card, CardHeader, CardTitle, CardContent, CardFooter, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, AlertTitle, AlertDescription, Accordion, AccordionItem, AccordionTrigger, AccordionContent, Collapsible, CollapsibleTrigger, CollapsibleContent, Tabs, TabsList, TabsTrigger, TabsContent, Toggle, AspectRatio, Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis, ButtonGroup, ButtonGroupSeparator, Kbd, KbdGroup, Typography, Popover, PopoverTrigger, PopoverContent, PopoverClose, Tooltip, TooltipTrigger, TooltipContent, HoverCard, HoverCardTrigger, HoverCardContent, Sheet, SheetTrigger, SheetContent, SheetClose, Drawer, DrawerTrigger, DrawerContent, DrawerClose, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, Select, Table, TableCaption, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarLabel, MenubarSeparator, MenubarShortcut, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace } from "@steadyblocks/react-native";

export default function App() {
  return (
    <SteadyblocksProvider palette="harbour" mode="system">
      <Card>
        <CardHeader><CardTitle>Sign in</CardTitle></CardHeader>
        <CardContent>
          <Input label="Email" keyboardType="email-address" autoComplete="email" required
            description="Work email only." error={error} />
        </CardContent>
        <CardFooter><Button loading={saving} onPress={save}>Save changes</Button></CardFooter>
      </Card>
    </SteadyblocksProvider>
  );
}
```

## Theming

- `SteadyblocksProvider` takes `palette` (curated level/harbour/graphite/kiln, 12 deprecated/alias still accepted, default `level`, or a custom palette object from `createPalette()` in `@steadyblocks/tokens`, plus optional `tokenOverrides`), `mode` (`"system"` default, follows OS Appearance via `useColorScheme`, `"light"` or `"dark"`) and comfort axes via `comfort={{ density, motion, textSize }}` or the individual `density`/`motion`/`textSize` props (individual props win), mirroring the web data attributes; Button/Input metrics scale with density/text size and hitSlop keeps touch targets ≥44dp in compact density.
- Components also work without a provider: Level following the OS colour scheme.
- `useSteadyblocksTheme()` returns `{ palette, mode, tokens, comfort }`. Tokens are JS values from `@steadyblocks/tokens` (`getNativeTokens(palette, mode)`, plus `spacing`, `radius`, `fontSize`) — never hard-code colours.

## Components (this adapter)

- **Button** — `Pressable`, variants primary/secondary/ghost/danger, sizes sm/md/lg. Loading keeps the label, shows `ActivityIndicator`, sets `accessibilityState={{ disabled: true, busy: true }}`. String children become the `accessibilityLabel`; icon-only buttons must pass `accessibilityLabel`. Touch target ≥44dp (sm is 36dp + `hitSlop`).
- **Input** — visible label `Text` + `TextInput`. `description`/`error` feed `accessibilityHint`; error also renders alert text (`role="alert"`, polite live region) and `aria-invalid` — never colour alone. `disabled`/`readOnly` map to `editable={false}`. Set `keyboardType`, `autoComplete`, `textContentType` for the data collected.
- **Card** — `View` parts (Header/Title/Description/Content/Footer), variants elevated/outlined/flat. `CardTitle` is `accessibilityRole="header"`. The card is never a press target; put a real `Button`/`Pressable` inside.
- **Badge** — `View`+`Text`, variants default/secondary/outline/danger/success/warning; never a press target, status in the text.
- **Avatar** — `Image` over initials fallback (`name` required for label + initials), sizes sm/md/lg, `accessibilityRole="image"`.
- **Separator** — 1dp `View` in `--sb-border` equivalent token; decorative by default (hidden from VoiceOver/TalkBack).
- **Skeleton** — animated-opacity `View`, hidden from accessibility; announce loading on the region. Pulse follows provider motion (static under reduced/none or OS reduce-motion via `useReduceMotion()`).
- **Spinner** — `ActivityIndicator` with `accessibilityRole="progressbar"`, busy state and task label.
- **Progress** — track/bar `View`s, `accessibilityRole="progressbar"` + `accessibilityValue`; omit `value` for indeterminate.
- **Label** — visible `Text`; RN has no label element, so the control still needs `accessibilityLabel`.
- **Textarea** — multiline `TextInput`, sizes sm/md/lg, `rows` sets minimum height; description/error feed `accessibilityHint`, error renders alert text and `aria-invalid`; `disabled`/`readOnly` map to `editable={false}`.
- **Checkbox** — `Pressable` row (≥44dp) with `accessibilityRole="checkbox"` and `accessibilityState={{ checked: true | false | "mixed", disabled }}`; `checked`/`onCheckedChange` or `defaultChecked`; `indeterminate` is the mixed parent state.
- **Switch** — platform `Switch` with token track/thumb colours; `checked`/`onCheckedChange` or `defaultChecked`; sizes scale the native control; label text also toggles.
- **RadioGroup / RadioGroupItem** — `accessibilityRole="radiogroup"`/`"radio"`, `accessibilityState={{ checked, selected, disabled }}`; `value`/`onValueChange` or `defaultValue`, orientation vertical/horizontal, ≥44dp rows.
- **Alert** — live-region `View`, variants info/success/warning/danger; `accessibilityRole="alert"`, assertive live region for warning/danger, polite for info/success; title + description in text, never colour alone. Parts `AlertTitle`/`AlertDescription`.
- **Accordion** — `Pressable` triggers (≥44dp) with `accessibilityState={{ expanded, disabled }}`; `type` single/multiple, `value`/`onValueChange` or `defaultValue`, `collapsible` for single; collapsed content is not rendered.
- **Collapsible** — `Pressable` trigger with `accessibilityState={{ expanded, disabled }}`; `open`/`onOpenChange` or `defaultOpen`; trigger label describes what expands.
- **Tabs** — `tablist`/`tab` roles on `Pressable` tabs (≥44dp) with `accessibilityState={{ selected, disabled }}`; `value`/`onValueChange` or `defaultValue`, orientation horizontal (scrolling list) or vertical; only the selected panel renders. Label the list (`label`).
- **Toggle** — `Pressable` with `accessibilityState={{ selected, disabled }}` (pressed state); variants default/outline/ghost, sizes sm/md/lg (sm hitSlop to 44dp); `pressed`/`onPressedChange` or `defaultPressed`.
- **AspectRatio** — ratio `View` (default 16/9, invalid falls back); children fill the box and keep their own `accessibilityLabel`.
- **Breadcrumb** — parts or `items` + `maxItems` (collapsed trail keeps the current page); links are `Pressable` with `accessibilityRole="link"` and ≥44dp targets, navigation via `onNavigate(item)`; current page is text with selected state and a "Current page" hint; separators hidden from VoiceOver/TalkBack, ellipsis announces "More pages".
- **ButtonGroup / ButtonGroupSeparator** — labelled `accessibilityRole="toolbar"` container, orientation horizontal/vertical; outer corners rounded, inner corners square, borders overlap 1dp (children must accept a `style` prop) and keep ≥44dp targets and their own semantics.
- **Kbd / KbdGroup** — key-cap `View` + `Text`, sizes sm/md/lg; never a press target; spell out symbol keys with `accessibilityLabel`.
- **Typography** — `Text` scale for variants h1-h4/lead/body/small/muted/code; heading variants (or heading `as`) get `accessibilityRole="header"`; muted/lead use the muted token, code is monospace on the surface token.
- **Popover** — `Pressable` trigger (≥44dp, `accessibilityState={{ expanded, disabled }}`) toggles a native `Modal` panel; backdrop press and Android back close. `open`/`onOpenChange` or `defaultOpen`, `side` anchors the panel.
- **Tooltip** — no hover on native: pressing the trigger toggles the hint `Modal`; pass the text as `hint` on `TooltipTrigger` so it is also the `accessibilityHint`. Plain text only, never essential.
- **HoverCard** — press toggles the preview `Modal` (no hover); the trigger action/navigation stays the app's job and must work without the card.
- **Sheet** — native `Modal` anchored to `side` (default right), title required as a header, backdrop/Android-back close, ≥44dp trigger/close `Pressable`s with expanded state.
- **Drawer** — native `Modal` anchored to `side` (default bottom), title required; the handle is visual only and hidden from assistive tech — no swipe-to-dismiss yet.
- **Field** — label/description/error `Text` chrome; clones its single control with `accessibilityLabel`/`accessibilityHint`/`aria-invalid`/`aria-required` (or render-prop). Orientation vertical/horizontal.
- **InputGroup** — `TextInput` in a bordered row with prefix/suffix addons; decorative addons hidden from assistive tech, `prefixLabel`/`suffixLabel` feed `accessibilityHint`; ≥44dp at md/lg.
- **InputOTP** — one `TextInput` (`keyboardType="number-pad"`, `textContentType="oneTimeCode"`, `autoComplete="sms-otp"`, paste/autofill fill all) over accessibility-hidden 44×52dp segments; `value`/`onValueChange` or `defaultValue`, `onComplete` at full length.
- **NativeSelect** — no native select element on RN: combobox trigger (≥44dp, expanded/disabled state, selected value text) opens a Modal radio option list (≥44dp rows, disabled options inert, backdrop/Android-back close).
- **Slider** — `accessibilityRole="adjustable"` Pressable (≥44dp) with `accessibilityValue` (min/max/now/text), increment/decrement accessibility actions and tap-on-track; `value`/`onValueChange` or `defaultValue`, `unit`/`valueText` for the announced value.
- **DropdownMenu** — `Pressable` trigger (≥44dp, expanded state, `aria-haspopup="menu"`) opens a native `Modal` menu panel; items are `menuitem` Pressables (≥44dp), destructive items use the danger token plus explicit wording, label/separator/shortcut parts included (shortcut hidden from assistive tech). `open`/`onOpenChange` or `defaultOpen`, `onSelect` on activation; backdrop/Android-back close.
- **Select** — combobox trigger (≥44dp, expanded state, selected value text) opens a Modal radio option list with group headings; disabled options inert, error renders alert text and `aria-invalid`. `value`/`onValueChange` or `defaultValue`; prefer NativeSelect for the simpler platform-style picker.
- **Table** — row/cell `View`s in a horizontal `ScrollView`, caption as header text, header cells on the surface token, selected rows with accent edge + selected state (keep a text cue), sortable headers as ≥44dp Pressables cycling sort direction. Sizes sm/md/lg set density; `striped` is a reading aid only.
- **Pagination** — ≥44dp `Pressable` page controls (sm via `hitSlop`) with selected/disabled state and "Page N"/"Current page, page N" labels; build items from `paginationRange(page, totalPages)`, previous/next disable at the ends, ellipsis hidden from assistive tech. `href` is web parity only.
- **ScrollArea** — labelled `ScrollView` (vertical default, `horizontal` orientation scrolls sideways, indicators follow orientation) with `maxHeight`/`maxWidth` bounds; never nest scroll areas.
- **Dialog** — native `Modal` (`accessibilityViewIsModal`), same controlled API as web: `open`/`onClose`, `title` required (header + modal `accessibilityLabel`), `description`, `footer`, sizes sm/md/lg (panel max-widths 384/512/704dp), `closeLabel` (default "Close dialog", ≥44dp close target). Accessibility focus moves to the title on open; Android back, backdrop press, close button and the iOS accessibility-escape gesture call `onClose` (backdrop hidden from assistive tech). Provider comfort axes drive padding/gap, title/description text size and the fade (off for reduced/none motion or OS reduce-motion). Focus return to the opener is the platform Modal's job.
- **AlertDialog** — native `Modal` (`accessibilityViewIsModal`) that must be answered: title + description required, confirm label names the action (destructive = danger fill + explicit wording), ≥44dp cancel/confirm, Android back cancels, backdrop does not dismiss. `open`/`onOpenChange` or `defaultOpen`, `onConfirm`/`onCancel`.
- **ContextMenu** — long-press region (≥44dp, hint "Long press for actions", expanded state) opens a native `Modal` menu panel; `label` names what the actions apply to, items are `menuitem` Pressables, destructive items danger + explicit wording. `open`/`onOpenChange` or `defaultOpen`, `onSelect`; backdrop/Android-back close.
- **Menubar** — `menubar`-role row of ≥44dp `menuitem` triggers (horizontal scroll, sm via hitSlop, expanded state); each menu opens in a native `Modal` panel with `menuitem` items. One menu open at a time, `onSelect` on activation; backdrop/Android-back close.
- **NavigationMenu** — labelled list of link-role Pressables (≥44dp, `active` = selected state + `aria-current`); disclosure triggers carry expanded state and panels render inline. Navigation is the app's `onPress` (`href` is web parity). `value`/`onValueChange` or `defaultValue`.
- **ToggleGroup** — labelled toolbar-role group of ≥44dp Pressables (sm via hitSlop); pressed maps to `accessibilityState` selected (plus `aria-pressed`), `type` single (string value) or multiple (`string[]`), variants default/outline, sizes sm/md/lg, orientation horizontal/vertical.
- **Attachment / AttachmentList** — file chip `View` with name + type/size/status metadata `Text`; remove is a ≥44dp Pressable labelled "Remove attachment <file name>", error announces assertively, uploading sets busy state. Opening the file is the app `onPress` (link role); `href` is web parity.
- **Bubble** — `View` surface, variant user/assistant/system/tool (user aligns end), position single/first/middle/last grouped corner radii; string children render as `Text` in the bubble colour. Semantics live on Message.
- **Message** — `View` with accessible label from author/time/status and busy state while sending/streaming; header author/time/status `Text` (failed assertive, streaming polite live region). `dateTime` is web parity.
- **MessageScroller** — labelled `ScrollView` with polite live region and `maxHeight` bound; auto-scrolls to the end only while at the bottom (same 48dp rule from `onScroll` metrics), ≥44dp scroll-to-latest Pressable appears when scrolled up; animated scroll only under full motion with no OS reduce-motion.
- **Trace** — ordered step `View`s with status/duration `Text`, polite summary live region, busy state while running; detail toggles are ≥44dp Pressables with `accessibilityState` expanded, detail text selectable. `expandedIds`/`onExpandedChange` or `defaultExpandedIds`.
- **Empty / EmptyAction** — polite live-region `View`, title `accessibilityRole="header"`, description `Text`, action ≥44dp Pressable (button, or link role with `href`; opening is the app `onAction`). Variant default/outline, icon hidden from assistive tech.
- **Item / ItemGroup** — labelled group `View`; static rows are plain Views, `href`/`onPress` rows are ≥44dp Pressables (link/button role, selected/disabled state, "✓ Selected" text cue), secondary actions outside the main pressable. Variants default/outline/muted, sizes sm/md/lg (sm via hitSlop).
- **Marker** — inline `View` + `Text`; label is the `accessibilityLabel`, glyph hidden; variant default/info/success/warning/danger, sizes sm/md.
- **Direction / DirectionProvider** — context + Yoga `direction` on the wrapper, `useDirection()` returns `{ dir, isRTL }`, defaulting from `I18nManager.isRTL`. It never calls `I18nManager.forceRTL`/`allowRTL`: flipping a running app needs a reload and is the app's startup decision.
- **Calendar** — ≥44dp day Pressables with selected/disabled state and full-date labels (today/selected named in the label), previous/next month Pressables, polite selected-date text; ISO `yyyy-mm-dd` values. No grid keyboard model on native.
- **Carousel** — current slide View labelled "Slide n of m: <title>", ≥44dp previous/next/dot Pressables with selected state, polite status text; opt-in autoplay with Pause. Swipe is not implemented — controls are the contract.
- **Combobox** — TextInput filter over radio-role option Pressables (≥44dp, selected/disabled state), result-count polite live region, Clear button; each option is its own focus target (no `aria-activedescendant`).
- **Command** — Modal palette (`accessibilityViewIsModal`) with TextInput filter and ≥44dp command Pressables (button role, disabled state, group in text); Android back closes without selecting; no global Cmd/Ctrl+K.
- **Resizable** — flex-proportioned Views; handle is an adjustable ≥44dp Pressable with increment/decrement accessibility actions, `accessibilityValue` percentage text, plus PanResponder drag.
- **Chart** — labelled `View`, bar `View`s (hidden from assistive tech) beside a label/value `Text` row per point, highest/lowest summary and data sentence as text; never colour-only. No SVG/canvas dependency.
- **CodeBlock** — selectable monospace `Text` in a horizontal `ScrollView`, title/language header text, ≥44dp copy Pressable delegating to the app-owned `onCopy` clipboard callback (honest status text when not wired). No syntax highlighting.
- **DataTable** — header/row `View`s in a horizontal `ScrollView`; sort, pagination and checkbox-selection Pressables ≥44dp (checked state, Selected text), labelled filter `TextInput`, polite row/selection counts, explicit empty text. Sorting is client-side.
- **DatePicker** — visible label `Text`, `yyyy-mm-dd` `TextInput` plus a toggle revealing the Calendar ≥44dp day Pressables; chosen date in words, assertive error text. No native date-picker dependency is bundled.
- **Questionnaire** — one question per step: radio/checkbox option Pressables ≥44dp with checked state, multiline `TextInput` for text, progress text + progressbar `View`, Back/Next Pressables, required-step assertive validation.
- **Sidebar** — labelled `View` with group heading `Text` and link/button Pressables ≥44dp; current item selected state + Current text, badge text, collapse toggle Pressable with expanded state (collapsed items show their initial, full name stays the label). No drawer/gesture behaviour bundled.
- **Toast / ToastProvider** — polite/assertive live-region Views in an anchored viewport (logical start/end resolve through direction), ≥44dp dismiss/action Pressables, timer pauses while a control is focused/pressed; `useToast().toast(...)` queue with `maxToasts` visible cap and FIFO promotion.

## Stories and tests

- Stories live in `packages/react-native/stories/` for Storybook React Native (on-device / Expo). No Storybook RN app is wired in this repo yet.
- Tests are SSR-safe unit tests over the pure logic layer (`src/logic.ts`, no `react-native` imports) and run in plain Node. On-device rendering, VoiceOver/TalkBack and Expo visual checks are preview-gated before release.
