// Steadyblocks docs site generator — Node standard library only, zero dependencies.
//
// Single source of truth: registry/registry.json (components, availability,
// variants/sizes/states, palettes, CLI/MCP tooling) and the real CSS in
// packages/tokens/src/. Per-component prose (accessibility contract, agent
// rules, examples) mirrors docs/components/*.md and packages/core specs.
// Output: static HTML in apps/docs/dist/ that works without JavaScript;
// site.js only enhances (palette/mode switcher, Dialog demo).

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_CATALOGUE } from "./icon-catalogue.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const docsDir = join(here, "..");
export const repoRoot = join(docsDir, "..", "..");

export function loadRegistry(root = repoRoot) {
  return JSON.parse(readFileSync(join(root, "registry", "registry.json"), "utf8"));
}

const esc = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const titleCase = (s) => s === "input-otp" ? "Input OTP" : s.split("-").map(cap).join(" ");

// Per-component prose. Availability/variants/sizes/states/styles come from the
// registry; this map only carries what the registry does not: summary,
// accessibility contract, agent rules and usage examples.
const DETAILS = {
  button: {
    summary:
      "A native <button>, styled only by semantic tokens. Enter and Space activate it, Tab order is natural, and focus is never trapped.",
    a11y: [
      "Native button element; never a clickable div.",
      'type="button" by default; type="submit" only for form submission.',
      "Icon-only buttons require an aria-label.",
      "Loading keeps the label visible, sets aria-busy, disables activation, and hides the spinner from assistive tech.",
      "Focus ring: 2px --sb-focus outline with 2px offset on :focus-visible; forced-colours mode uses Highlight.",
      "Minimum target height 44px at md/lg (36px at sm for dense toolbars); reduced motion is respected.",
    ],
    agentRules: [
      'Import from the package root: import { Button } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
      "Use a native button element; never a clickable div.",
      'Default type is "button"; set type="submit" only inside a form that should submit.',
      "Icon-only buttons must have an aria-label.",
      "While loading, keep the label visible, set aria-busy, and disable activation.",
      "Style only through semantic tokens; never hard-code colours or remove the focus outline.",
    ],
    react: `import { Button } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";

<Button onClick={save}>Save changes</Button>
<Button variant="secondary">Cancel</Button>
<Button loading>Saving</Button>
<Button aria-label="Close">×</Button>`,
    vue: `<script setup>
import { Button } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
</script>
<template><Button variant="secondary">Cancel</Button></template>`,
    rn: `import { SteadyblocksProvider, Button } from "@steadyblocks/react-native";

<SteadyblocksProvider palette="harbour" mode="system">
  <Button onPress={save}>Save changes</Button>
  <Button variant="danger" loading={deleting}>Delete</Button>
</SteadyblocksProvider>`,
    rnNote:
      'Pressable with accessibilityRole="button"; string children become the accessibilityLabel (icon-only must pass it explicitly); loading sets accessibilityState={{ disabled: true, busy: true }} and shows an ActivityIndicator; touch target ≥44dp (sm via hitSlop).',
  },
  input: {
    summary:
      "A native <input> with a visible label, styled only by semantic tokens. Description and error text are wired for assistive tech, and invalid never relies on colour alone.",
    a11y: [
      "Visible <label> always, associated via htmlFor/for. Placeholder is never the label.",
      'description and error are wired through aria-describedby; error also sets aria-invalid="true" and role="alert".',
      "Required shows a visual * (hidden from assistive tech; the native required attribute carries the meaning).",
      "Invalid state never relies on colour alone — error text is always shown.",
      "Set type, autoComplete, inputMode and name for the data being collected.",
      "Focus ring: 2px --sb-focus outline with 2px offset on :focus-visible; minimum target height 44px at md/lg.",
    ],
    agentRules: [
      'Import from the package root: import { Input } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
      "Always pass a visible label; never use placeholder as the only label.",
      "Pass description for format hints and error for validation messages; both are wired via aria-describedby.",
      "Set type, autoComplete, inputMode and name for the data being collected.",
      "Keep the visible focus ring; invalid state must not rely on colour alone.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Input } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/input.css";

<Input label="Email" type="email" autoComplete="email" required
  description="Work email only." error={error} />`,
    vue: `<script setup>
import { ref } from "vue";
import { Input } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/input.css";
const email = ref("");
</script>
<template>
  <Input v-model="email" label="Email" type="email" autocomplete="email" required />
</template>`,
    rn: `import { Input } from "@steadyblocks/react-native";

<Input label="Email" keyboardType="email-address" autoComplete="email" required
  description="Work email only." error={error} />`,
    rnNote:
      "Visible label Text + TextInput; description/error feed accessibilityHint, error renders alert text and aria-invalid; disabled/readOnly map to editable={false}.",
  },
  dialog: {
    summary:
      "A modal dialog: native <dialog> (showModal) on web, native Modal on React Native, styled only by semantic tokens. Controlled in every adapter: you own the open state.",
    a11y: [
      "title is required and becomes the accessible name via aria-labelledby; description via aria-describedby. aria-modal while open.",
      "Focus moves into the dialog on open; Tab / Shift+Tab cycle inside (focus trap).",
      "Escape closes; backdrop click closes; the close button is labelled (closeLabel, default “Close dialog”).",
      "Focus returns to the element that opened the dialog on close (web). React Native: native Modal with accessibilityViewIsModal, accessibility focus to the title, Android back / backdrop / close / accessibility-escape close.",
      "Use a modal only for tasks that must interrupt. Destructive confirmations name the action (“Delete project”, not “OK”).",
    ],
    agentRules: [
      'Import from the package root: import { Dialog } from "@steadyblocks/react" (or "@steadyblocks/vue" / "@steadyblocks/react-native").',
      "Always pass a title; it becomes the accessible name via aria-labelledby.",
      "Dialog is controlled: pass open and handle onClose (React/React Native) / update:open (Vue); never render a second modal over it.",
      "Use a modal only for tasks that must interrupt; prefer inline UI for non-blocking content.",
      "Destructive confirmations must name the action in the confirm button.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Button, Dialog } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/button.css";

<Dialog open={open} onClose={() => setOpen(false)}
  title="Delete project?" description="This cannot be undone."
  footer={<>
    <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="danger" onClick={remove}>Delete project</Button>
  </>}>
  <p>Body content.</p>
</Dialog>`,
    vue: `<script setup>
import { ref } from "vue";
import { Button, Dialog } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/button.css";
const open = ref(false);
</script>
<template>
  <Dialog v-model:open="open" title="Delete project?" description="This cannot be undone.">
    <p>Body content.</p>
    <template #footer>
      <Button variant="danger" @click="open = false">Delete project</Button>
    </template>
  </Dialog>
</template>`,
    rn: `import { Button, Dialog } from "@steadyblocks/react-native";\n\n<Dialog open={open} onClose={() => setOpen(false)} title="Delete project?" description="This cannot be undone." footer={<><Button variant="secondary" onPress={() => setOpen(false)}>Cancel</Button><Button variant="danger" onPress={remove}>Delete project</Button></>}>Body content.</Dialog>`,
    rnNote:
      "Native Modal with accessibilityViewIsModal, same controlled API as web; Android back, backdrop press, close button and accessibility-escape close it, accessibility focus moves to the title, close target ≥44dp, provider comfort axes drive padding/text size/motion.",
  },
  card: {
    summary:
      "A container with header, title, description, content and footer parts, styled only by semantic tokens. The card itself is never a click target.",
    a11y: [
      "The card is not focusable and never a click target. Whole-card navigation uses one real link with class sb-card__link (stretched-link pattern); the focus ring wraps the card.",
      "CardTitle renders a heading — pick the level (as=\"h2\"…\"h6\") that fits the page outline.",
      "Do not nest interactive elements inside a stretched link; other controls stay above it.",
    ],
    agentRules: [
      'Import from the package root: import { Card, CardHeader, CardTitle, CardContent } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
      "Never make the whole card a click target; put one real link or button inside.",
      "CardTitle must use the heading level that fits the surrounding page outline.",
      "Do not nest interactive elements inside a stretched link.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/card.css";
import "@steadyblocks/tokens/button.css";

<Card as="article">
  <CardHeader>
    <CardTitle as="h2">Level</CardTitle>
    <CardDescription>Softened dark theme.</CardDescription>
  </CardHeader>
  <CardContent>4 curated palettes × light/dark.</CardContent>
  <CardFooter><Button>Use theme</Button></CardFooter>
</Card>`,
    vue: `<script setup>
import { Card, CardHeader, CardTitle, CardContent } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/card.css";
</script>
<template>
  <Card as="article">
    <CardHeader><CardTitle as="h2">Level</CardTitle></CardHeader>
    <CardContent>4 curated palettes × light/dark.</CardContent>
  </Card>
</template>`,
    rn: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "@steadyblocks/react-native";

<Card>
  <CardHeader><CardTitle>Level</CardTitle><CardDescription>Softened dark theme.</CardDescription></CardHeader>
  <CardContent><CardDescription>4 curated palettes × light/dark.</CardDescription></CardContent>
  <CardFooter><Button>Use theme</Button></CardFooter>
</Card>`,
    rnNote:
      'View/Text parts; CardTitle is accessibilityRole="header"; never a press target — put a real Button/Pressable inside.',
  },
  badge: {
    summary: "Plain-text status label — never clickable, and status meaning reads in the text, never colour alone.",
    a11y: [
      "Not focusable, no role; it is plain text.",
      "Status must be in the text itself (Passed/Failed), never colour alone.",
    ],
    agentRules: [
      "Import from the package root: import { Badge } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Never make a badge clickable; Button for actions, link for navigation.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Badge } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Badge variant=\"success\">Passed</Badge>`,
    vue: `<script setup>
import { Badge } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Badge variant=\"success\">Passed</Badge></template>`,
    rn: `import { Badge } from \"@steadyblocks/react-native\";

<Badge variant=\"success\">Passed</Badge>`,
    rnNote: "View+Text, never a press target; status colours are native status tokens.",
  },
  avatar: {
    summary: "Image with initials fallback. Always pass name — it drives alt text, initials and the accessible label.",
    a11y: [
      "Image alt is the person's name; empty alt only when the name is adjacent text.",
      "Fallback initials are decorative; the full name is the accessible label.",
      "Not focusable; wrap in a real link/button to navigate.",
    ],
    agentRules: [
      "Import from the package root: import { Avatar } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Always pass name so fallback and label work when the image fails.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Avatar } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Avatar name=\"Alex Rivera\" src=\"/avatar.png\" />`,
    vue: `<script setup>
import { Avatar } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Avatar name=\"Alex Rivera\" src=\"/avatar.png\" /></template>`,
    rn: `import { Avatar } from \"@steadyblocks/react-native\";

<Avatar name=\"Alex Rivera\" src=\"https://example.com/avatar.png\" />`,
    rnNote: "Image over initials; accessibilityRole=\"image\" with the name as label.",
  },
  separator: {
    summary: "Divider, horizontal or vertical. Decorative by default; semantic only when sections need dividing for screen readers.",
    a11y: [
      "Decorative separators are aria-hidden.",
      "Semantic horizontal renders a native hr; vertical uses role separator with aria-orientation.",
      "Not focusable.",
    ],
    agentRules: [
      "Import from the package root: import { Separator } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Default to decorative; vertical needs a sized parent.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Separator } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Separator />`,
    vue: `<script setup>
import { Separator } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Separator /></template>`,
    rn: `import { Separator } from \"@steadyblocks/react-native\";

<Separator />`,
    rnNote: "1dp View in the border token; decorative hidden from VoiceOver/TalkBack.",
  },
  skeleton: {
    summary: "Decorative loading placeholder matching the shape of incoming content, pulse removed under reduced motion.",
    a11y: [
      "Always aria-hidden; never announced.",
      "Announce loading once on the region with aria-busy and status text.",
    ],
    agentRules: [
      "Import from the package root: import { Skeleton } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Match the shape it replaces to avoid layout shift.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Skeleton } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Skeleton variant=\"text\" width=\"70%\" />`,
    vue: `<script setup>
import { Skeleton } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Skeleton variant=\"text\" width=\"70%\" /></template>`,
    rn: `import { Skeleton } from \"@steadyblocks/react-native\";

<Skeleton variant=\"text\" width={180} />`,
    rnNote: "Animated-opacity View hidden from accessibility; announce on the region.",
  },
  spinner: {
    summary: "Loading indicator with a status label naming the actual task.",
    a11y: [
      "role status with an accessible label, default Loading.",
      "Hide it when adjacent text already announces loading.",
      "Not focusable.",
    ],
    agentRules: [
      "Import from the package root: import { Spinner } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Label the task: label=\"Saving\", not a generic spinner.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Spinner } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Spinner label=\"Saving\" />`,
    vue: `<script setup>
import { Spinner } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Spinner label=\"Saving\" /></template>`,
    rn: `import { Spinner } from \"@steadyblocks/react-native\";

<Spinner label=\"Saving\" />`,
    rnNote: "ActivityIndicator with accessibilityRole progressbar, busy state and label.",
  },
  progress: {
    summary: "Determinate or indeterminate progress with a required accessible label.",
    a11y: [
      "role progressbar with valuemin/max and valuenow when determinate.",
      "Indeterminate omits valuenow; never fake a percentage.",
      "Label is required and names what is progressing.",
    ],
    agentRules: [
      "Import from the package root: import { Progress } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Always label it: label=\"Upload progress\".",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Progress } from \"@steadyblocks/react\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";

<Progress label=\"Upload progress\" value={40} />`,
    vue: `<script setup>
import { Progress } from \"@steadyblocks/vue\";
import \"@steadyblocks/tokens/tokens.css\";
import \"@steadyblocks/tokens/display.css\";
</script>
<template><Progress label=\"Upload progress\" :value=\"40\" /></template>`,
    rn: `import { Progress } from \"@steadyblocks/react-native\";

<Progress label=\"Upload progress\" value={40} />`,
    rnNote: "Track/bar Views with accessibilityRole progressbar and accessibilityValue.",
  },
  label: {
    summary: "Visible label for a form control, associated by htmlFor/for or by wrapping. Placeholder is never the label.",
    a11y: [
      "Native label element; clicking it focuses or activates the associated control.",
      "Required shows a visual * hidden from assistive tech; the control's native required attribute carries the meaning.",
      "Not focusable itself; it enlarges the control's click/tap target.",
    ],
    agentRules: [
      "Import from the package root: import { Label } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Every form control needs a visible label; placeholder is never the label.",
      "Pass htmlFor (React) / for (Vue) matching the control id, or wrap the control.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Label, Input } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
import "@steadyblocks/tokens/input.css";

<Label htmlFor="email" required>Email</Label>`,
    vue: `<script setup>
import { Label } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
</script>
<template><Label for="email" required>Email</Label></template>`,
    rn: `import { Label } from "@steadyblocks/react-native";

<Label required>Feedback</Label>`,
    rnNote: "Text only — React Native has no label element, so the control still needs accessibilityLabel.",
  },
  textarea: {
    summary: "Native multiline textarea with a visible label. Description and error are wired for assistive tech; Enter inserts a newline, never submits.",
    a11y: [
      "Visible label always, associated via htmlFor/for. Placeholder is never the label.",
      "description and error wire aria-describedby; error sets aria-invalid and role alert — never colour alone.",
      "Native editing keys preserved; focus is never trapped. Focus ring 2px --sb-focus on focus-visible.",
    ],
    agentRules: [
      "Import from the package root: import { Textarea } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Always pass a visible label; set rows for the expected answer length.",
      "Pass description/error so aria-describedby wiring is automatic.",
      "Style only through semantic tokens; never hard-code colours.",
    ],
    react: `import { Textarea } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";

<Textarea label="Feedback" description="What worked, what did not?" rows={4} />`,
    vue: `<script setup>
import { ref } from "vue";
import { Textarea } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
const feedback = ref("");
</script>
<template><Textarea v-model="feedback" label="Feedback" :rows="4" /></template>`,
    rn: `import { Textarea } from "@steadyblocks/react-native";

<Textarea label="Feedback" description="What worked, what did not?" rows={4} />`,
    rnNote: "Multiline TextInput; description/error feed accessibilityHint, error renders alert text; disabled/readOnly map to editable false.",
  },
  checkbox: {
    summary: "Native checkbox with a visible label; the whole row is the target. Indeterminate is the mixed parent state, not a third value.",
    a11y: [
      "Space toggles (native behaviour); Enter does not. Tab order is natural.",
      "Checked state is implicit; indeterminate sets aria-checked mixed.",
      "description/error wire aria-describedby; error sets aria-invalid and role alert.",
      "State reads from check mark/dash plus label, never colour alone; row target at least 44px.",
    ],
    agentRules: [
      "Import from the package root: import { Checkbox } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Always pass a visible label naming what is selected.",
      "Use indeterminate only for a parent with some children checked.",
      "Style only through semantic tokens; never hard-code colours or remove the focus outline.",
    ],
    react: `import { Checkbox } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";

<Checkbox label="Email me product updates" description="One email a month." />
<Checkbox label="Select all components" indeterminate />`,
    vue: `<script setup>
import { ref } from "vue";
import { Checkbox } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
const updates = ref(false);
</script>
<template><Checkbox v-model="updates" label="Email me product updates" /></template>`,
    rn: `import { Checkbox } from "@steadyblocks/react-native";

<Checkbox label="Email me product updates" checked={updates} onCheckedChange={setUpdates} />`,
    rnNote: "Pressable row with accessibilityRole checkbox and accessibilityState checked true/false/mixed; at least 44dp target.",
  },
  switch: {
    summary: "A setting that takes effect immediately, announced as on/off. Use Checkbox when the choice is submitted with a form.",
    a11y: [
      "Native checkbox with role switch on web; Space toggles, announced via aria-checked as on/off.",
      "Label names the setting, never only On/Off.",
      "Thumb position plus track colour show state; transition removed under reduced motion.",
    ],
    agentRules: [
      "Import from the package root: import { Switch } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Switch applies immediately; Checkbox is submitted with a form — pick accordingly.",
      "Always pass a visible label naming the setting.",
      "Style only through semantic tokens; never hard-code colours or remove the focus outline.",
    ],
    react: `import { Switch } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";

<Switch label="Email notifications" description="Applies immediately." />`,
    vue: `<script setup>
import { ref } from "vue";
import { Switch } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
const notifications = ref(true);
</script>
<template><Switch v-model="notifications" label="Email notifications" /></template>`,
    rn: `import { Switch } from "@steadyblocks/react-native";

<Switch label="Email notifications" checked={on} onCheckedChange={setOn} />`,
    rnNote: "Platform Switch with token track/thumb colours; sizes scale the native control; label text also toggles.",
  },
  "radio-group": {
    summary: "Mutually exclusive options, all visible. Native fieldset/legend and radios sharing one name, so arrow keys move and select.",
    a11y: [
      "Group label is the legend; every option has its own visible label.",
      "Tab reaches the checked option (or first); arrow keys move and select; Space selects. Disabled options are skipped by arrows.",
      "Group description/error wire aria-describedby; error sets aria-invalid and role alert.",
      "Exactly one option checked at a time; row targets at least 44px.",
    ],
    agentRules: [
      "Import from the package root: import { RadioGroup, RadioGroupItem } from \"@steadyblocks/react\" (or \"@steadyblocks/vue\", \"@steadyblocks/react-native\").",
      "Always pass a group label plus a visible label per option with a stable value.",
      "Control with value/onValueChange (React, React Native) or v-model (Vue).",
      "Use for 2-7 visible options; Select for longer lists. Style only through semantic tokens.",
    ],
    react: `import { RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";

<RadioGroup label="Theme" value={theme} onValueChange={setTheme} required>
  <RadioGroupItem value="level" label="Level" />
  <RadioGroupItem value="harbour" label="Harbour" />
</RadioGroup>`,
    vue: `<script setup>
import { ref } from "vue";
import { RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle } from "@steadyblocks/vue";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/form.css";
const theme = ref("level");
</script>
<template>
  <RadioGroup v-model="theme" label="Theme" required>
    <RadioGroupItem value="level" label="Level" />
    <RadioGroupItem value="harbour" label="Harbour" />
  </RadioGroup>
</template>`,
    rn: `import { RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle } from "@steadyblocks/react-native";

<RadioGroup label="Theme" value={theme} onValueChange={setTheme}>
  <RadioGroupItem value="level" label="Level" />
  <RadioGroupItem value="harbour" label="Harbour" />
</RadioGroup>`,
    rnNote: "radiogroup/radio roles on Pressable rows, accessibilityState checked/selected/disabled, at least 44dp rows.",
  },
  alert: {
    summary: "Inline message with title and description. Warning and danger announce assertively; info and success politely. Meaning is in the text, never colour alone.",
    a11y: ["warning/danger use role=\"alert\"; info/success role=\"status\".", "Title states what happened; description says what to do next.", "Icon is aria-hidden decoration; variant colour is never the only signal."],
    agentRules: ['Import from the package root: import { Alert } from "@steadyblocks/react".', "Use danger/warning only for problems needing attention; info/success for outcomes.", "Always pass a title; add description for the next step."],
    react: `import { Alert } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/disclosure.css";\n\n<Alert variant="danger" title="Payment failed" description="Check the card details and try again." />`,
    vue: `<script setup>\nimport { Alert } from "@steadyblocks/vue";\n</script>\n<template><Alert variant="success" title="Saved" /></template>`,
    rn: `import { Alert } from "@steadyblocks/react-native";\n\n<Alert variant="warning" title="Offline" description="Changes sync when you reconnect." />`,
    rnNote: "accessibilityRole alert with assertive/polite live region by variant; title and description combine into one label.",
  },
  accordion: {
    summary: "Stacked sections, one or many open. Native buttons in headings; panels are labelled regions.",
    a11y: ["Trigger is a button in a heading with aria-expanded and aria-controls.", "Panel is role=\"region\" labelled by its trigger; collapsed panels are hidden.", "ArrowUp/ArrowDown/Home/End move between triggers; disabled items are skipped."],
    agentRules: ['Import parts from the package root: Accordion, AccordionItem, AccordionTrigger, AccordionContent.', "Give every item a stable value and a trigger label naming its content.", "type=\"single\" for one open section, \"multiple\" when comparing sections matters."],
    react: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/disclosure.css";\n\n<Accordion type="single" defaultValue="shipping">\n  <AccordionItem value="shipping">\n    <AccordionTrigger>Shipping</AccordionTrigger>\n    <AccordionContent>Ships in 2-3 days.</AccordionContent>\n  </AccordionItem>\n</Accordion>`,
    vue: `<script setup>\nimport { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@steadyblocks/vue";\n</script>\n<template><Accordion type="multiple"><AccordionItem value="a"><AccordionTrigger>A</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem></Accordion></template>`,
    rn: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@steadyblocks/react-native";`,
    rnNote: "Pressable triggers with expanded accessibilityState; only open panels render.",
  },
  collapsible: {
    summary: "One show/hide region with a labelled trigger button.",
    a11y: ["Trigger button carries aria-expanded and aria-controls.", "Content region is labelled by the trigger and hidden while closed.", "Use Accordion when several related sections stack."],
    agentRules: ['Import Collapsible, CollapsibleTrigger, CollapsibleContent from the package root.', "Trigger text names what opens, e.g. \"Show advanced options\"."],
    react: `import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/disclosure.css";\n\n<Collapsible><CollapsibleTrigger>Advanced options</CollapsibleTrigger><CollapsibleContent>…</CollapsibleContent></Collapsible>`,
    vue: `<script setup>\nimport { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@steadyblocks/vue";\n</script>\n<template><Collapsible><CollapsibleTrigger>Advanced</CollapsibleTrigger><CollapsibleContent>…</CollapsibleContent></Collapsible></template>`,
    rn: `import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@steadyblocks/react-native";`,
    rnNote: "Pressable trigger with expanded state; content renders only while open.",
  },
  tabs: {
    summary: "Views switched in place with full tab keyboard behaviour: arrows, Home/End, automatic or manual activation.",
    a11y: ["tablist/tab/tabpanel roles with aria-selected and controls/labelledby pairing.", "Roving tabindex: selected tab is the only tab stop; arrows wrap and skip disabled.", "Selected is weight plus underline, never colour alone."],
    agentRules: ['Import Tabs, TabsList, TabsTrigger, TabsContent from the package root.', "Label the tablist; every tab gets a stable value and short label.", "Tabs switch views in place — use links for navigation."],
    react: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/disclosure.css";\n\n<Tabs defaultValue="general"><TabsList label="Settings"><TabsTrigger value="general">General</TabsTrigger><TabsTrigger value="billing">Billing</TabsTrigger></TabsList><TabsContent value="general">…</TabsContent><TabsContent value="billing">…</TabsContent></Tabs>`,
    vue: `<script setup>\nimport { Tabs, TabsList, TabsTrigger, TabsContent } from "@steadyblocks/vue";\n</script>\n<template><Tabs default-value="general"><TabsList label="Settings"><TabsTrigger value="general">General</TabsTrigger></TabsList><TabsContent value="general">…</TabsContent></Tabs></template>`,
    rn: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@steadyblocks/react-native";`,
    rnNote: "tablist/tab roles, selected/disabled accessibilityState, horizontal list scrolls, only selected panel renders.",
  },
  toggle: {
    summary: "A button that stays pressed: bold, favourite, filter on/off. Pressed state is announced, not just coloured.",
    a11y: ["aria-pressed carries the state; label names what toggles.", "Pressed shows fill plus weight, never colour alone.", "Space and Enter toggle natively; disabled toggles are inert."],
    agentRules: ['Import { Toggle } from the package root.', "Use Toggle for on/off actions, Checkbox for form values, Switch for settings taking effect immediately.", "Icon-only toggles require an aria-label."],
    react: `import { Toggle } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/disclosure.css";\n\n<Toggle aria-label="Bold" defaultPressed>B</Toggle>`,
    vue: `<script setup>\nimport { Toggle } from "@steadyblocks/vue";\n</script>\n<template><Toggle aria-label="Bold">B</Toggle></template>`,
    rn: `import { Toggle } from "@steadyblocks/react-native";\n\n<Toggle accessibilityLabel="Bold">B</Toggle>`,
    rnNote: "Pressable with selected accessibilityState and aria-pressed; small size keeps a 44dp target via hitSlop.",
  },
  "aspect-ratio": {
    summary: "A reserved width/height box for media, so the page does not shift while it loads. The child fills the box and keeps its own accessible name.",
    a11y: ["Plain container with no role; the image, video or embed inside carries alt text or a label.", "Invalid or non-positive ratios fall back to 16/9 instead of collapsing.", "Not focusable; interactive children keep their own keyboard behaviour."],
    agentRules: ['Import { AspectRatio } from the package root.', "Pass ratio as width/height (16/9, 4/3, 1); one media child fills the box.", "Never use the box as a substitute for alt text."],
    react: `import { AspectRatio } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/layout.css";\n\n<AspectRatio ratio={16 / 9}><img src="/hero.jpg" alt="Team reviewing the dashboard" /></AspectRatio>`,
    vue: `<script setup>\nimport { AspectRatio } from "@steadyblocks/vue";\n</script>\n<template><AspectRatio :ratio="4 / 3"><img src="/hero.jpg" alt="Team reviewing the dashboard" /></AspectRatio></template>`,
    rn: `import { AspectRatio } from "@steadyblocks/react-native";\n\n<AspectRatio ratio={16 / 9}><Image source={hero} accessibilityLabel="Team reviewing the dashboard" /></AspectRatio>`,
    rnNote: "ratio View with an absolute-fill child container; media keeps its own accessibilityLabel.",
  },
  breadcrumb: {
    summary: "The trail back home: a labelled nav landmark with an ordered list, real links for ancestors, and the current page as text.",
    a11y: ['nav aria-label="Breadcrumb" wrapping ol/li, so position and count are announced.', 'Current page is aria-current="page" text, never a link to itself.', "Separators are aria-hidden; a collapsed ellipsis announces as More pages."],
    agentRules: ['Import Breadcrumb and parts from the package root, or pass items.', "Last item (or current: true) is the current page; ancestors need real hrefs.", "Collapse long trails with maxItems — the current page always stays visible."],
    react: `import { Breadcrumb } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/layout.css";\n\n<Breadcrumb maxItems={4} items={[{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing", current: true }]} />`,
    vue: `<script setup>\nimport { Breadcrumb } from "@steadyblocks/vue";\n</script>\n<template><Breadcrumb :items="[{ label: 'Home', href: '/' }, { label: 'Billing', current: true }]" /></template>`,
    rn: `import { Breadcrumb } from "@steadyblocks/react-native";\n\n<Breadcrumb items={trail} onNavigate={(item) => navigation.navigate(item.label)} />`,
    rnNote: "Pressable links with link role and 44dp targets; current page is selected-state text with a Current page hint; separators hidden from assistive tech.",
  },
  "button-group": {
    summary: "Related actions attached into one unit — shared borders, square inner corners, one named group.",
    a11y: ["role=group with a label naming the set; the group itself is not focusable.", "Children keep their semantics (button, toggle, link) and natural Tab order — no roving tabindex.", "Separator is aria-hidden decoration."],
    agentRules: ['Import { ButtonGroup, ButtonGroupSeparator } from the package root.', "Always pass label; group 2-5 related actions.", "Tabs switch views, Toggle is one on/off — ButtonGroup is neither."],
    react: `import { Button, ButtonGroup } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/layout.css";\n\n<ButtonGroup label="Text alignment"><Button variant="secondary">Left</Button><Button variant="secondary">Center</Button><Button variant="secondary">Right</Button></ButtonGroup>`,
    vue: `<script setup>\nimport { Button, ButtonGroup } from "@steadyblocks/vue";\n</script>\n<template><ButtonGroup label="History"><Button variant="secondary">Undo</Button><Button variant="secondary">Redo</Button></ButtonGroup></template>`,
    rn: `import { Button, ButtonGroup } from "@steadyblocks/react-native";\n\n<ButtonGroup label="Document actions"><Button variant="secondary">Save</Button><Button variant="secondary">Share</Button></ButtonGroup>`,
    rnNote: "toolbar-role container; outer corners rounded, borders overlap 1dp, children keep 44dp targets (they must accept a style prop).",
  },
  kbd: {
    summary: "A keyboard key, labelled as one. Plain text in a key cap — it documents a shortcut, it never triggers one.",
    a11y: ["Semantic kbd element; not focusable, never a button or link.", "Symbol-only keys (Command, Option, Shift glyphs) need the spelled-out name for screen readers.", "The + between keys in a group is aria-hidden decoration."],
    agentRules: ['Import { Kbd, KbdGroup } from the package root.', "Only for real keyboard keys, next to the action they trigger.", "Spell out symbol keys with aria-label or adjacent text."],
    react: `import { Kbd, KbdGroup } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/layout.css";\n\n<KbdGroup><Kbd aria-label="Command">\u2318</Kbd><Kbd>K</Kbd></KbdGroup>`,
    vue: `<script setup>\nimport { Kbd } from "@steadyblocks/vue";\n</script>\n<template>Press <Kbd>Esc</Kbd> to close.</template>`,
    rn: `import { Kbd, KbdGroup } from "@steadyblocks/react-native";\n\n<KbdGroup><Kbd accessibilityLabel="Command">\u2318</Kbd><Kbd>K</Kbd></KbdGroup>`,
    rnNote: "key-cap View and Text, never a press target; string children become the accessibilityLabel.",
  },
  typography: {
    summary: "The type scale as a component: variants pick the semantic element, so headings, lead, body, small, muted and code stay in outline order.",
    a11y: ["h1-h4 render headings, lead/body/muted paragraphs, small and code their elements.", "as decouples visual size from heading level — levels never skip for styling.", "Body and lead keep a 65ch measure and comfortable leading; muted stays AA."],
    agentRules: ['Import { Typography } from the package root.', "One h1 per page; keep heading levels in order, use as for size/level mismatches.", "No inline font sizes or hard-coded colours."],
    react: `import { Typography } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/layout.css";\n\n<Typography variant="h1">Comfort tokens, honest contracts</Typography>\n<Typography variant="lead">Four curated palettes, light and dark.</Typography>`,
    vue: `<script setup>\nimport { Typography } from "@steadyblocks/vue";\n</script>\n<template><Typography variant="h2" as="h3">Section</Typography></template>`,
    rn: `import { Typography } from "@steadyblocks/react-native";\n\n<Typography variant="h2">Layout primitives</Typography>`,
    rnNote: "Text scale; heading variants announce as native headers, muted/lead use the muted token, code is monospace on surface.",
  },
  icon: {
    summary: "200 original stroke icons on a 24 grid. Individual exports (HomeIcon) tree-shake; Icon by dynamic name pulls the full set. Decorative by default, label when the icon alone carries meaning.",
    a11y: ["Decorative by default: hidden from assistive tech, surrounding text/control carries the name.", "label renders role=img with that name; never label inside an already-labelled control.", "Never a button/link, not focusable; never emoji as icons."],
    agentRules: ['Import { HomeIcon } or { Icon } from the package root; prefer individual exports for tree-shaking.', "name/paths/segments/definition, size, strokeWidth, color (currentColor), rotate, flips, viewBox configurable in every framework.", "Sidebar items accept icon (name or homeIcon definition); collapsed rail shows the icon, full accessible names stay."],
    react: `import { HomeIcon, Icon } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/icon.css";\n\n<HomeIcon />\n<Icon name="settings" size="lg" />`,
    vue: `<script setup>\nimport { HomeIcon, Icon } from "@steadyblocks/vue";\n</script>\n<template><HomeIcon /><Icon name="settings" size="lg" /></template>`,
    rn: `import { HomeIcon, Icon } from "@steadyblocks/react-native";\n\n<HomeIcon />\n<Icon name="settings" size="lg" />`,
    rnNote: "Segments render as rotated Views (no SVG dependency); colour defaults to theme text, label becomes accessibilityLabel.",
  },
  popover: {
    summary: "A non-modal panel anchored to its trigger — filters, share options, small forms. Escape or a click outside closes it and focus returns to the trigger.",
    a11y: ["Trigger button carries aria-haspopup=\"dialog\", aria-expanded and aria-controls.", "Content is a non-modal role=\"dialog\" labelled by the trigger, hidden while closed.", "Tab moves into the content and on through the page; focus is never trapped. Escape closes and returns focus."],
    agentRules: ['Import Popover, PopoverTrigger, PopoverContent, PopoverClose from the package root.', "Trigger label names what opens, e.g. \"Filters\".", "Use Dialog/Sheet when the task must interrupt; Tooltip for a short hint."],
    react: `import { Popover, PopoverTrigger, PopoverContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/overlay.css";\n\n<Popover side="bottom" align="start">\n  <PopoverTrigger>Filters</PopoverTrigger>\n  <PopoverContent>Filter options…</PopoverContent>\n</Popover>`,
    vue: `<script setup>\nimport { Popover, PopoverTrigger, PopoverContent } from "@steadyblocks/vue";\n</script>\n<template><Popover><PopoverTrigger>Filters</PopoverTrigger><PopoverContent>…</PopoverContent></Popover></template>`,
    rn: `import { Popover, PopoverTrigger, PopoverContent } from "@steadyblocks/react-native";\n\n<Popover><PopoverTrigger>Filters</PopoverTrigger><PopoverContent title="Filters">…</PopoverContent></Popover>`,
    rnNote: "Pressable trigger (44dp, expanded state) toggles a native Modal panel; backdrop press and Android back close.",
  },
  tooltip: {
    summary: "A short plain-text hint on hover and keyboard focus. It supplements the trigger label; it never replaces it and never holds interactive content.",
    a11y: ["Content is role=\"tooltip\", wired to the trigger with aria-describedby, hidden while closed.", "Hover or focus shows it after 400ms; leave/blur hides it; Escape hides it in place.", "Plain text only — no links, buttons or essential instructions. Icon-only triggers still need an aria-label."],
    agentRules: ['Import Tooltip, TooltipTrigger, TooltipContent from the package root.', "A few words of hint text; essential content goes inline or in a Popover.", "Never put interactive content in a tooltip."],
    react: `import { Tooltip, TooltipTrigger, TooltipContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/overlay.css";\n\n<Tooltip>\n  <TooltipTrigger aria-label="Save">Save</TooltipTrigger>\n  <TooltipContent>Save changes</TooltipContent>\n</Tooltip>`,
    vue: `<script setup>\nimport { Tooltip, TooltipTrigger, TooltipContent } from "@steadyblocks/vue";\n</script>\n<template><Tooltip><TooltipTrigger>Save</TooltipTrigger><TooltipContent>Save changes</TooltipContent></Tooltip></template>`,
    rn: `import { Tooltip, TooltipTrigger, TooltipContent } from "@steadyblocks/react-native";\n\n<Tooltip><TooltipTrigger hint="Save changes">Save</TooltipTrigger><TooltipContent>Save changes</TooltipContent></Tooltip>`,
    rnNote: "No hover on native: press toggles the hint Modal; the hint prop is also the accessibilityHint.",
  },
  "hover-card": {
    summary: "A rich preview of a linked thing — person, repo, product — on hover and focus. The trigger link works without the card.",
    a11y: ["Trigger is a real link (href) or button with aria-expanded and aria-controls.", "Opens after 700ms hover/focus; moving into the card keeps it open; leaving closes after 300ms.", "Tab reaches links inside; Escape closes and returns focus to the trigger."],
    agentRules: ['Import HoverCard, HoverCardTrigger, HoverCardContent from the package root.', "Never hide essential actions only in a hover card.", "The trigger destination must work without hovering."],
    react: `import { HoverCard, HoverCardTrigger, HoverCardContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/overlay.css";\n\n<HoverCard>\n  <HoverCardTrigger href="/people/alex">@alex</HoverCardTrigger>\n  <HoverCardContent>Software Engineer…</HoverCardContent>\n</HoverCard>`,
    vue: `<script setup>\nimport { HoverCard, HoverCardTrigger, HoverCardContent } from "@steadyblocks/vue";\n</script>\n<template><HoverCard><HoverCardTrigger href="/people/alex">@alex</HoverCardTrigger><HoverCardContent>…</HoverCardContent></HoverCard></template>`,
    rn: `import { HoverCard, HoverCardTrigger, HoverCardContent } from "@steadyblocks/react-native";\n\n<HoverCard><HoverCardTrigger>@alex</HoverCardTrigger><HoverCardContent title="Alex Rivera">…</HoverCardContent></HoverCard>`,
    rnNote: "Press toggles the preview Modal (no hover on native); navigation stays the app's job.",
  },
  sheet: {
    summary: "A modal panel anchored to an edge for a focused sub-task — filters, details, an edit form. Title required, focus trapped, Escape closes.",
    a11y: ["Native dialog with showModal; aria-modal, aria-labelledby the title, aria-describedby the description.", "Focus moves in on open, Tab cycles inside, Escape and overlay click close, focus returns to the trigger.", "Side top/bottom/left/right; trigger carries aria-haspopup, aria-expanded, aria-controls."],
    agentRules: ['Import Sheet, SheetTrigger, SheetContent, SheetClose from the package root.', "Always pass a title to SheetContent.", "Never render a second modal over a sheet."],
    react: `import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/overlay.css";\n\n<Sheet side="right">\n  <SheetTrigger>Open filters</SheetTrigger>\n  <SheetContent title="Filters" footer={<SheetClose>Apply</SheetClose>}>…</SheetContent>\n</Sheet>`,
    vue: `<script setup>\nimport { Sheet, SheetTrigger, SheetContent } from "@steadyblocks/vue";\n</script>\n<template><Sheet><SheetTrigger>Open filters</SheetTrigger><SheetContent title="Filters">…</SheetContent></Sheet></template>`,
    rn: `import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@steadyblocks/react-native";\n\n<Sheet side="right"><SheetTrigger>Open filters</SheetTrigger><SheetContent title="Filters">…</SheetContent></Sheet>`,
    rnNote: "Native Modal anchored to the side; backdrop press and Android back close; 44dp trigger/close.",
  },
  drawer: {
    summary: "A modal bottom-first panel for mobile-style actions. The drag handle is visual only in this release — no swipe-to-dismiss yet.",
    a11y: ["Native dialog with showModal; aria-modal, aria-labelledby the title, focus trap, Escape/overlay close, focus return.", "Handle is aria-hidden decoration, not a drag target.", "Side bottom (default)/top/left/right; every action is a real button inside."],
    agentRules: ['Import Drawer, DrawerTrigger, DrawerContent, DrawerClose from the package root.', "Always pass a title to DrawerContent.", "Do not promise swipe/drag-to-dismiss."],
    react: `import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/overlay.css";\n\n<Drawer>\n  <DrawerTrigger>Actions</DrawerTrigger>\n  <DrawerContent title="Actions" footer={<DrawerClose>Cancel</DrawerClose>}>…</DrawerContent>\n</Drawer>`,
    vue: `<script setup>\nimport { Drawer, DrawerTrigger, DrawerContent } from "@steadyblocks/vue";\n</script>\n<template><Drawer><DrawerTrigger>Actions</DrawerTrigger><DrawerContent title="Actions">…</DrawerContent></Drawer></template>`,
    rn: `import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@steadyblocks/react-native";\n\n<Drawer><DrawerTrigger>Actions</DrawerTrigger><DrawerContent title="Actions">…</DrawerContent></Drawer>`,
    rnNote: "Native Modal anchored to the side; handle hidden from assistive tech; backdrop/Android-back close.",
  },
  field: {
    summary: "Label, description and error chrome around exactly one control, wired onto it — id, aria-describedby, aria-invalid, required, disabled.",
    a11y: ["Visible label associated via htmlFor/for; required * is aria-hidden, native required carries the meaning.", "description/error wire aria-describedby (existing describedby preserved); error sets aria-invalid and role alert.", "No extra tab stops and no role of its own; the control keeps its semantics. Focus is never trapped."],
    agentRules: ['Import { Field } from the package root.', "Wrap exactly one control; do not repeat the label inside it.", "Always pass a visible label; placeholder is never the label."],
    react: `import { Field } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/form-advanced.css";\n\n<Field label="Email" description="Work email only." required>\n  <input className="sb-input sb-input--md" type="email" autoComplete="email" />\n</Field>`,
    vue: `<script setup>\nimport { Field } from "@steadyblocks/vue";\n</script>\n<template><Field label="Email" required><input class="sb-input sb-input--md" type="email" autocomplete="email" /></Field></template>`,
    rn: `import { Field } from "@steadyblocks/react-native";\n\n<Field label="Email" required><TextInput keyboardType="email-address" /></Field>`,
    rnNote: "Label/description/error Text; clones the control with accessibilityLabel/accessibilityHint, aria-invalid and aria-required.",
  },
  "input-group": {
    summary: "An input with start/end addons as one labelled group. Decorative addons are aria-hidden; meaningful ones are labelled into aria-describedby.",
    a11y: ["role=group labelled by the visible label; the input keeps its own accessible name from that label.", "Addons are aria-hidden unless prefixLabel/suffixLabel wires their meaning via aria-describedby.", "description/error wire aria-describedby; error sets aria-invalid and role alert. Clicking an addon focuses the input."],
    agentRules: ['Import { InputGroup } from the package root.', "Always pass a visible label; a currency symbol addon is not the label.", "Label meaningful addons with prefixLabel/suffixLabel."],
    react: `import { InputGroup } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/form-advanced.css";\n\n<InputGroup label="Price" prefix="$" prefixLabel="US dollars" suffix="USD" inputMode="decimal" />`,
    vue: `<script setup>\nimport { InputGroup } from "@steadyblocks/vue";\n</script>\n<template><InputGroup v-model="price" label="Price" prefix="$" prefix-label="US dollars" /></template>`,
    rn: `import { InputGroup } from "@steadyblocks/react-native";\n\n<InputGroup label="Price" prefix="$" prefixLabel="US dollars" keyboardType="decimal-pad" />`,
    rnNote: "TextInput in a bordered row; decorative addons hidden from assistive tech, labelled addons feed accessibilityHint; rows at least 44dp at md.",
  },
  "input-otp": {
    summary: "One-time code as ONE native input (autocomplete one-time-code, numeric keyboard, paste fills all) over aria-hidden segment boxes.",
    a11y: ["Single input carries the whole code; segments are aria-hidden display only.", "Visible label names the code; description/error wire aria-describedby, error sets aria-invalid.", "Paste and SMS autofill fill all segments; focus never auto-advances and is never trapped."],
    agentRules: ['Import { InputOTP } from the package root.', "Never build one-input-per-digit OTPs.", "Keep one-time-code autocomplete and the numeric keyboard; onComplete fires at full length."],
    react: `import { InputOTP } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/form-advanced.css";\n\n<InputOTP label="Verification code" value={code} onValueChange={setCode} onComplete={verify} required />`,
    vue: `<script setup>\nimport { InputOTP } from "@steadyblocks/vue";\n</script>\n<template><InputOTP v-model="code" label="Verification code" @complete="verify" required /></template>`,
    rn: `import { InputOTP } from "@steadyblocks/react-native";\n\n<InputOTP label="Verification code" value={code} onValueChange={setCode} />`,
    rnNote: "One TextInput (number-pad, textContentType oneTimeCode, sms-otp autofill) over accessibility-hidden 44x52dp segments.",
  },
  "native-select": {
    summary: "A real native select with a visible label — platform picker, type-ahead and keyboard behaviour, nothing reimplemented.",
    a11y: ["Native select element; visible label via htmlFor/for, placeholder option is never the label.", "Placeholder is the empty first option, disabled when required; disabled options stay visible.", "description/error wire aria-describedby; error sets aria-invalid and role alert."],
    agentRules: ['Import { NativeSelect } from the package root.', "Stable option values, plain-text labels; disabled instead of removing unavailable choices.", "RadioGroup for 2-7 visible options; NativeSelect for long lists."],
    react: `import { NativeSelect } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/form-advanced.css";\n\n<NativeSelect label="Country" placeholder="Choose a country" required options={[{ value: "in", label: "India" }]} />`,
    vue: `<script setup>\nimport { NativeSelect } from "@steadyblocks/vue";\n</script>\n<template><NativeSelect v-model="country" label="Country" placeholder="Choose a country" :options="countries" required /></template>`,
    rn: `import { NativeSelect } from "@steadyblocks/react-native";\n\n<NativeSelect label="Country" placeholder="Choose a country" options={countries} value={country} onValueChange={setCountry} />`,
    rnNote: "No native select on RN: combobox trigger (44dp, expanded state, value text) opens a Modal radio option list; backdrop/Android back close.",
  },
  slider: {
    summary: "Native range input with a visible label and value readout. Arrows, Home/End and PageUp/PageDown come from the platform.",
    a11y: ["Native input type=range; label names what adjusts, current value shows as text.", "unit/valueText feeds aria-valuetext so the announced value carries meaning.", "Values clamp and snap to step; disabled is inert. description/error wire aria-describedby."],
    agentRules: ['Import { Slider } from the package root.', "Always label it and pass unit or valueText.", "Approximate range values only; exact numbers belong in Input/NativeSelect."],
    react: `import { Slider } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/form-advanced.css";\n\n<Slider label="Volume" unit="%" value={volume} onValueChange={setVolume} />`,
    vue: `<script setup>\nimport { Slider } from "@steadyblocks/vue";\n</script>\n<template><Slider v-model="volume" label="Volume" unit="%" /></template>`,
    rn: `import { Slider } from "@steadyblocks/react-native";\n\n<Slider label="Volume" unit="%" value={volume} onValueChange={setVolume} />`,
    rnNote: "Adjustable Pressable (44dp) with accessibilityValue and increment/decrement actions, plus tap-on-track; no bundled native slider.",
  },

  "dropdown-menu": {
    summary: "Action menu from a trigger button: menu/menuitem roles, arrows/Home/End/type-ahead, Escape returns focus.",
    a11y: ["Trigger aria-haspopup=menu, aria-expanded, aria-controls; items are menuitem buttons.", "Arrows wrap and skip disabled; type-ahead matches label starts; Escape/Tab closes, Escape returns focus.", "Destructive items say the action in text, never colour alone; shortcuts are aria-hidden."],
    agentRules: ['Import DropdownMenu parts from the package root.', "Items are actions: Select chooses a value, links navigate.", "Controlled open/onOpenChange or v-model:open; activation fires onSelect/@select."],
    react: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/data.css";\n\n<DropdownMenu><DropdownMenuTrigger>Actions</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu>`,
    vue: `<script setup>\nimport { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@steadyblocks/vue";\n</script>\n<template><DropdownMenu><DropdownMenuTrigger>Actions</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem @select="rename">Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu></template>`,
    rn: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@steadyblocks/react-native";\n\n<DropdownMenu><DropdownMenuTrigger>Actions</DropdownMenuTrigger><DropdownMenuContent title="Actions"><DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu>`,
    rnNote: "Trigger Pressable (44dp, expanded state); content opens in a native Modal panel, backdrop/Android back close.",
  },
  select: {
    summary: "Custom listbox select with grouped options: combobox trigger, aria-activedescendant highlight, type-ahead.",
    a11y: ["Visible label; placeholder is a prompt, never the label. description/error wire aria-describedby, error sets aria-invalid.", "Listbox/option roles, aria-selected on the chosen option, disabled options skipped by arrows.", "Enter/Space commits, Escape cancels without changing the value, Tab closes and moves on."],
    agentRules: ['Import { Select } from the package root.', "Stable option values and text labels; group with the group field.", "Prefer NativeSelect for the platform picker; Select for grouped options."],
    react: `import { Select } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/data.css";\n\n<Select label="Country" placeholder="Choose a country" options={countries} value={country} onValueChange={setCountry} />`,
    vue: `<script setup>\nimport { Select } from "@steadyblocks/vue";\n</script>\n<template><Select v-model="country" label="Country" placeholder="Choose a country" :options="countries" /></template>`,
    rn: `import { Select } from "@steadyblocks/react-native";\n\n<Select label="Country" options={countries} value={country} onValueChange={setCountry} />`,
    rnNote: "Combobox trigger (44dp, expanded state, value text) opens a Modal radio option list with group headings.",
  },
  table: {
    summary: "Native table semantics with a caption, scope=col headers and sortable columns; wide tables scroll in their wrapper.",
    a11y: ["Caption names the data; headers scope=col; aria-sort on the sorted column only.", "Sort headers are buttons cycling ascending/descending/unsorted, state in the label.", "Selected rows carry a text cue, never colour alone; empty state is a text row."],
    agentRules: ['Import Table parts from the package root.', "Tabular data only; always caption it.", "Sizes sm/md/lg set density; striped never encodes meaning."],
    react: `import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/data.css";\n\n<Table caption="Projects"><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Steadyblocks</TableCell></TableRow></TableBody></Table>`,
    vue: `<script setup>\nimport { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@steadyblocks/vue";\n</script>\n<template><Table caption="Projects"><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Steadyblocks</TableCell></TableRow></TableBody></Table></template>`,
    rn: `import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@steadyblocks/react-native";\n\n<Table caption="Projects"><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Steadyblocks</TableCell></TableRow></TableBody></Table>`,
    rnNote: "Row/cell Views in a horizontal ScrollView; caption header text, selected state, sort Pressables at least 44dp.",
  },
  pagination: {
    summary: "Labelled nav of page controls built from paginationRange: first/last/current with ellipses, ends disable.",
    a11y: ["Nav landmark labelled Pagination (or more specific); list of page controls.", "Exactly one aria-current=page, shown by fill plus weight; ellipsis aria-hidden.", "Previous/next disable at the ends instead of disappearing; page names are Page N."],
    agentRules: ['Import Pagination parts from the package root.', "Build items from paginationRange(page, totalPages) in @steadyblocks/core.", "href links when pages have URLs, onPageChange buttons when they do not."],
    react: `import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/data.css";\n\n<Pagination aria-label="Results pages"><PaginationContent><PaginationItem><PaginationPrevious page={page} totalPages={total} onPageChange={setPage} /></PaginationItem><PaginationItem><PaginationLink page={page} current /></PaginationItem><PaginationItem><PaginationNext page={page} totalPages={total} onPageChange={setPage} /></PaginationItem></PaginationContent></Pagination>`,
    vue: `<script setup>\nimport { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@steadyblocks/vue";\n</script>\n<template><Pagination aria-label="Results pages"><PaginationContent><PaginationItem><PaginationLink :page="page" current @page-change="setPage" /></PaginationItem></PaginationContent></Pagination></template>`,
    rn: `import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@steadyblocks/react-native";\n\n<Pagination aria-label="Results pages"><PaginationContent><PaginationItem><PaginationLink page={page} current onPageChange={setPage} /></PaginationItem></PaginationContent></Pagination>`,
    rnNote: "Pressable controls at least 44dp (sm via hitSlop) with selected/disabled state; href is web parity only.",
  },
  "scroll-area": {
    summary: "Labelled, keyboard-focusable native scroll region with a styled scrollbar; vertical, horizontal or both.",
    a11y: ["Region role with an aria-label naming the content; tabIndex 0 so keyboard users can scroll it.", "Native arrow/PageUp/PageDown/Home/End scrolling; no wheel hijacking, no focus trap.", "Interactive children stay in Tab order and scroll into view natively."],
    agentRules: ['Import { ScrollArea } from the package root.', "Always label it and set maxHeight/maxWidth bounds.", "Never nest scroll areas; unbounded content belongs in page flow."],
    react: `import { ScrollArea } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/data.css";\n\n<ScrollArea label="Release notes" maxHeight={240}>{notes}</ScrollArea>`,
    vue: `<script setup>\nimport { ScrollArea } from "@steadyblocks/vue";\n</script>\n<template><ScrollArea label="Release notes" :max-height="240">…</ScrollArea></template>`,
    rn: `import { ScrollArea } from "@steadyblocks/react-native";\n\n<ScrollArea label="Release notes" maxHeight={240}>{notes}</ScrollArea>`,
    rnNote: "Labelled ScrollView; horizontal orientation scrolls sideways, indicators follow orientation.",
  },

  "alert-dialog": {
    summary: "Modal decision dialog that must be answered: title + description required, explicit confirm wording, cancel focused first.",
    a11y: ["Native dialog showModal (Modal on RN), role=alertdialog, aria-modal, title via aria-labelledby, description via aria-describedby.", "Focus starts on cancel (the safe choice); Tab cycles inside; Escape cancels; backdrop does not dismiss; focus returns to the opener.", "Confirm names the action (never OK); destructive variant is danger styling plus explicit wording."],
    agentRules: ['Import AlertDialog parts from the package root.', "Title and description are both required; state the consequence.", "Controlled open/onOpenChange or v-model:open; onConfirm/@confirm and onCancel/@cancel."],
    react: `import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/navigation.css";\n\n<AlertDialog><AlertDialogTrigger>Delete project</AlertDialogTrigger><AlertDialogContent title="Delete this project?" description="This cannot be undone." confirmLabel="Delete project" variant="destructive" onConfirm={remove} /></AlertDialog>`,
    vue: `<script setup>\nimport { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@steadyblocks/vue";\n</script>\n<template><AlertDialog><AlertDialogTrigger>Delete project</AlertDialogTrigger><AlertDialogContent title="Delete this project?" description="This cannot be undone." confirm-label="Delete project" variant="destructive" @confirm="remove" /></AlertDialog></template>`,
    rn: `import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@steadyblocks/react-native";\n\n<AlertDialog><AlertDialogTrigger>Delete project</AlertDialogTrigger><AlertDialogContent title="Delete this project?" description="This cannot be undone." confirmLabel="Delete project" variant="destructive" onConfirm={remove} /></AlertDialog>`,
    rnNote: "Native Modal with accessibilityViewIsModal; Android back cancels, backdrop does not dismiss.",
  },
  "context-menu": {
    summary: "Right-click / long-press / Shift+F10 action menu for a labelled region, reusing the DropdownMenu keyboard model.",
    a11y: ["Trigger region labelled with what the actions apply to; aria-haspopup=menu, aria-expanded, aria-controls.", "Arrows wrap and skip disabled; Home/End jump; type-ahead; Escape returns focus to the region.", "Destructive items say the action in text; the same actions must be reachable without right-click."],
    agentRules: ['Import ContextMenu parts from the package root.', "label is required and names the menu.", "Controlled open/onOpenChange or v-model:open; activation fires onSelect/@select."],
    react: `import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/navigation.css";\n\n<ContextMenu label="Project actions"><ContextMenuTrigger>Right-click here</ContextMenuTrigger><ContextMenuContent><ContextMenuItem onSelect={rename}>Rename</ContextMenuItem></ContextMenuContent></ContextMenu>`,
    vue: `<script setup>\nimport { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@steadyblocks/vue";\n</script>\n<template><ContextMenu label="Project actions"><ContextMenuTrigger>Right-click here</ContextMenuTrigger><ContextMenuContent><ContextMenuItem @select="rename">Rename</ContextMenuItem></ContextMenuContent></ContextMenu></template>`,
    rn: `import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@steadyblocks/react-native";\n\n<ContextMenu label="Project actions"><ContextMenuTrigger>Long-press here</ContextMenuTrigger><ContextMenuContent><ContextMenuItem onSelect={rename}>Rename</ContextMenuItem></ContextMenuContent></ContextMenu>`,
    rnNote: "Long-press trigger (44dp, hint announced) opens a native Modal menu panel; backdrop/Android back close.",
  },
  menubar: {
    summary: "App-style command bar (File/Edit/View): menubar/menu roles, roving tabindex, arrow navigation between menus.",
    a11y: ["Menubar labelled; triggers are menuitems with aria-haspopup=menu, aria-expanded, aria-controls.", "Tab in once; ArrowLeft/Right/Home/End between menus; ArrowDown opens to first item, ArrowUp to last.", "Inside a menu: arrows/type-ahead/Escape as DropdownMenu; ArrowLeft/Right switch menus."],
    agentRules: ['Import Menubar parts from the package root.', "Commands, not links: NavigationMenu for site navigation.", "Stable value per MenubarMenu; activation fires onSelect/@select."],
    react: `import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/navigation.css";\n\n<Menubar label="Project commands"><MenubarMenu value="file"><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem onSelect={create}>New</MenubarItem></MenubarContent></MenubarMenu></Menubar>`,
    vue: `<script setup>\nimport { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@steadyblocks/vue";\n</script>\n<template><Menubar label="Project commands"><MenubarMenu value="file"><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem @select="create">New</MenubarItem></MenubarContent></MenubarMenu></Menubar></template>`,
    rn: `import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@steadyblocks/react-native";\n\n<Menubar label="Project commands"><MenubarMenu value="file"><MenubarTrigger>File</MenubarTrigger><MenubarContent title="File"><MenubarItem onSelect={create}>New</MenubarItem></MenubarContent></MenubarMenu></Menubar>`,
    rnNote: "Triggers are 44dp menuitem Pressables in a horizontal scroll row; each menu opens in a native Modal panel.",
  },
  "navigation-menu": {
    summary: "Labelled nav landmark of real links with disclosure panels: aria-expanded triggers, Escape closes, current page marked.",
    a11y: ["Nav landmark with a distinct label; links remain real anchors with href.", "Disclosure triggers aria-expanded/controls; one panel at a time; Escape closes and returns focus.", "Current page link carries aria-current=page plus fill and weight."],
    agentRules: ['Import NavigationMenu parts from the package root.', "Never menuitems for navigation; panels hold links only.", "Controlled value/onValueChange or v-model; null closes all."],
    react: `import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/navigation.css";\n\n<NavigationMenu label="Main"><NavigationMenuList><NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><ul><li><NavigationMenuLink href="/steadyblocks" active>Steadyblocks</NavigationMenuLink></li></ul></NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu>`,
    vue: `<script setup>\nimport { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@steadyblocks/vue";\n</script>\n<template><NavigationMenu label="Main"><NavigationMenuList><NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="/steadyblocks" active>Steadyblocks</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu></template>`,
    rn: `import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@steadyblocks/react-native";\n\n<NavigationMenu label="Main"><NavigationMenuList><NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink active onPress={open}>Steadyblocks</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu>`,
    rnNote: "Link-role Pressables (44dp, active = selected state); panels render inline; navigation is the app onPress.",
  },
  "toggle-group": {
    summary: "Labelled group of aria-pressed buttons: single or multiple pressed state, roving tabindex and arrows on web.",
    a11y: ["Group label names the set; items are buttons with aria-pressed (selected state on RN).", "Tab in once; arrows move focus without changing value; Enter/Space presses; disabled skipped.", "Pressed is fill + weight + aria-pressed, never colour alone."],
    agentRules: ['Import { ToggleGroup, ToggleGroupItem } from the package root.', "label required; icon-only items need aria-label/accessibilityLabel.", "single = string value, multiple = string[]; v-model in Vue."],
    react: `import { ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/navigation.css";\n\n<ToggleGroup label="Text alignment" value={align} onValueChange={setAlign}><ToggleGroupItem value="left">Left</ToggleGroupItem><ToggleGroupItem value="center">Center</ToggleGroupItem></ToggleGroup>`,
    vue: `<script setup>\nimport { ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/vue";\n</script>\n<template><ToggleGroup label="Text alignment" v-model="align"><ToggleGroupItem value="left">Left</ToggleGroupItem><ToggleGroupItem value="center">Center</ToggleGroupItem></ToggleGroup></template>`,
    rn: `import { ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/react-native";\n\n<ToggleGroup label="Text alignment" value={align} onValueChange={setAlign}><ToggleGroupItem value="left">Left</ToggleGroupItem><ToggleGroupItem value="center">Center</ToggleGroupItem></ToggleGroup>`,
    rnNote: "44dp Pressables; pressed maps to accessibilityState selected; group label with toolbar role.",
  },

  attachment: {
    summary: "File chip with name, type/size/status metadata as text and a remove action that names the file.",
    a11y: ["Group labelled by file name; metadata (PDF · 1.5 KB · Ready) is text, never icon/colour alone.", "Remove is a real button labelled Remove attachment <file name>; uploading is aria-busy with percentage, error is role=alert text.", "href renders a real link; without it the name is text, never a fake click target."],
    agentRules: ['Import { Attachment, AttachmentList } from the package root.', "name required; pass sizeBytes/mimeType; status ready/uploading/error.", "onRemove/@remove renders the labelled remove button; omit for read-only."],
    react: `import { Attachment, AttachmentList } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/agent-chat.css";\n\n<AttachmentList label="Attachments"><Attachment name="report.pdf" sizeBytes={1536} mimeType="application/pdf" href="/files/report.pdf" download onRemove={remove} /></AttachmentList>`,
    vue: `<script setup>\nimport { Attachment, AttachmentList } from "@steadyblocks/vue";\n</script>\n<template><AttachmentList label="Attachments"><Attachment name="report.pdf" :size-bytes="1536" mime-type="application/pdf" removable @remove="remove" /></AttachmentList></template>`,
    rn: `import { Attachment, AttachmentList } from "@steadyblocks/react-native";\n\n<AttachmentList label="Attachments"><Attachment name="report.pdf" sizeBytes={1536} mimeType="application/pdf" onRemove={remove} /></AttachmentList>`,
    rnNote: "Remove is a 44dp Pressable with the same label; opening the file is the app onPress (link role), href is web parity.",
  },
  bubble: {
    summary: "Visual message surface inside Message: variant fill/alignment and grouped corners for consecutive messages.",
    a11y: ["Plain container by default — the enclosing Message article carries author/time/status semantics.", "position first/middle/last only changes corners/spacing; it never hides the author from assistive tech.", "Never focusable or clickable; label only when standing alone without a Message."],
    agentRules: ['Import { Bubble } from the package root, inside Message.', "variant user/assistant/system/tool; user aligns end, others start.", "Group consecutive bubbles with position; keep one Message per message."],
    react: `import { Bubble, Message } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/agent-chat.css";\n\n<Message author="You" kind="user" status="read"><Bubble variant="user" position="first">Ship it</Bubble></Message>`,
    vue: `<script setup>\nimport { Bubble, Message } from "@steadyblocks/vue";\n</script>\n<template><Message author="You" kind="user" status="read"><Bubble variant="user" position="first">Ship it</Bubble></Message></template>`,
    rn: `import { Bubble, Message } from "@steadyblocks/react-native";\n\n<Message author="You" kind="user" status="read"><Bubble variant="user" position="first">Ship it</Bubble></Message>`,
    rnNote: "View with token colours; alignSelf for alignment, corner radii from the same grouping rules.",
  },
  message: {
    summary: "One message as an article: author, time and delivery/streaming status in text around Bubble/Attachment/Trace content.",
    a11y: ["Article accessible name from author (+ time/status); header shows author text and a time element with dateTime.", "Status sending/sent/delivered/read/failed/streaming is words; failed is role=alert, streaming/sending aria-busy with polite status.", "Not focusable; retry/copy actions are real buttons after the content."],
    agentRules: ['Import { Message, Bubble } from the package root.', "author required; kind user/assistant/system/tool; time text plus dateTime ISO.", "Failed needs a retry button; streaming sets aria-busy."],
    react: `import { Bubble, Message } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/agent-chat.css";\n\n<Message author="You" kind="user" time="10:42" dateTime="2026-12-21T10:42:00+05:30" status="read"><Bubble variant="user">Ship it</Bubble></Message>`,
    vue: `<script setup>\nimport { Bubble, Message } from "@steadyblocks/vue";\n</script>\n<template><Message author="You" kind="user" time="10:42" date-time="2026-12-21T10:42:00+05:30" status="read"><Bubble variant="user">Ship it</Bubble></Message></template>`,
    rn: `import { Bubble, Message } from "@steadyblocks/react-native";\n\n<Message author="You" kind="user" time="10:42" status="read"><Bubble variant="user">Ship it</Bubble></Message>`,
    rnNote: "View with the same accessible label/busy state; time/status are Text with live-region announcements; dateTime is web parity.",
  },
  "message-scroller": {
    summary: "Conversation log viewport: role=log live region, keyboard-scrollable history, scroll-to-latest button when scrolled up.",
    a11y: ["role=log with a label is a polite live region; appended messages announce, history never re-announces.", "Viewport tabIndex 0 for native keyboard scrolling; new messages never steal focus or yank a reader in history.", "Scroll-to-latest is a real labelled button that appears when scrolled up and disappears at the bottom."],
    agentRules: ['Import { MessageScroller, Message, Bubble } from the package root.', "label the conversation and set maxHeight; Message children in chronological order.", "Stream tokens inside the last Message, never a log entry per token."],
    react: `import { Bubble, Message, MessageScroller } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/agent-chat.css";\n\n<MessageScroller label="Support conversation" maxHeight={320}>{messages.map((m) => <Message key={m.id} author={m.author}><Bubble>{m.text}</Bubble></Message>)}</MessageScroller>`,
    vue: `<script setup>\nimport { Bubble, Message, MessageScroller } from "@steadyblocks/vue";\n</script>\n<template><MessageScroller label="Support conversation" :max-height="320"><Message author="Agent"><Bubble>Hello</Bubble></Message></MessageScroller></template>`,
    rn: `import { Bubble, Message, MessageScroller } from "@steadyblocks/react-native";\n\n<MessageScroller label="Support conversation" maxHeight={320}><Message author="Agent"><Bubble>Hello</Bubble></Message></MessageScroller>`,
    rnNote: "ScrollView with polite live region, same at-bottom rule from onScroll metrics, 44dp scroll-to-latest Pressable.",
  },
  trace: {
    summary: "Agent run trace from step data: summary, ordered steps with status/duration in words, expandable detail.",
    a11y: ["Region labelled by label with an ordered step list; summary (x of y succeeded, failures, total) is aria-live polite.", "Status/duration are text, never icon/colour alone; aria-busy while any step runs.", "Detail toggles are buttons with aria-expanded/controls naming the step; detail region labelled by the toggle."],
    agentRules: ['Import { Trace } from the package root.', "steps data with stable ids; status pending/running/succeeded/failed/skipped.", "expandedIds/onExpandedChange or v-model:expanded-ids; defaultExpandedIds uncontrolled; no secrets in detail."],
    react: `import { Trace } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/agent-chat.css";\n\n<Trace label="Agent trace — fix run" defaultExpandedIds={["write"]} steps={[{ id: "search", label: "Search docs", status: "succeeded", durationMs: 800 }, { id: "write", label: "Write fix", status: "failed", detail: "AssertionError" }]} />`,
    vue: `<script setup>\nimport { Trace } from "@steadyblocks/vue";\n</script>\n<template><Trace label="Agent trace" :steps="steps" v-model:expanded-ids="expanded" /></template>`,
    rn: `import { Trace } from "@steadyblocks/react-native";\n\n<Trace label="Agent trace" steps={steps} expandedIds={expanded} onExpandedChange={setExpanded} />`,
    rnNote: "Ordered Views; toggles are 44dp Pressables with expanded state; summary is a polite live region; detail selectable.",
  },
  empty: {
    summary: "Empty state for zero results: polite status, real heading, description and one recovery action.",
    a11y: ["Container role=status labelled by the title, described by the description — announces when it replaces loading/content, focus never moves.", "Title is a real heading (headingLevel 2/3/4); icon decorative aria-hidden.", "Recovery action is a real button/link naming the outcome; never a clickable container."],
    agentRules: ['Import { Empty, EmptyAction } from the package root.', "title required; description says why + next step; headingLevel fits the outline.", "actionLabel + onAction/href or action children; variant default/outline."],
    react: `import { Empty } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/feedback.css";\n\n<Empty variant="outline" icon="○" title="No projects yet" description="Create your first project to get started." actionLabel="Create project" onAction={createProject} />`,
    vue: `<script setup>\nimport { Empty } from "@steadyblocks/vue";\n</script>\n<template><Empty variant="outline" title="No projects yet" description="Create your first project." action-label="Create project" @action="createProject" /></template>`,
    rn: `import { Empty } from "@steadyblocks/react-native";\n\n<Empty variant="outline" title="No projects yet" description="Create your first project." actionLabel="Create project" onAction={createProject} />`,
    rnNote: "Polite live-region View; title is an accessibility header; action is a 44dp Pressable (button/link role).",
  },
  item: {
    summary: "List row: static content, a real link, or a real button, inside a real list with selected text cue.",
    a11y: ["ItemGroup is a ul with optional label; each Item is an li so count/position announce.", "Static items add no Tab stop; href = real link, onClick = real button, secondary actions outside the main control.", "Selected is fill + weight + Selected text (aria-current/aria-pressed), never colour alone."],
    agentRules: ['Import { Item, ItemGroup } from the package root.', "title required; href for navigation OR onClick for action, never both.", "Variants default/outline/muted, sizes sm/md/lg; disabled needs a reason in text."],
    react: `import { Item, ItemGroup } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/feedback.css";\n\n<ItemGroup label="Projects"><Item variant="outline" title="Steadyblocks" description="Agent-ready components" href="/projects/steadyblocks" selected /></ItemGroup>`,
    vue: `<script setup>\nimport { Item, ItemGroup } from "@steadyblocks/vue";\n</script>\n<template><ItemGroup label="Projects"><Item variant="outline" title="Steadyblocks" href="/projects/steadyblocks" selected /></ItemGroup></template>`,
    rn: `import { Item, ItemGroup } from "@steadyblocks/react-native";\n\n<ItemGroup label="Projects"><Item variant="outline" title="Steadyblocks" href="#steadyblocks" selected onPress={open} /></ItemGroup>`,
    rnNote: "Labelled View group; interactive items are 44dp Pressables (link/button role, selected/disabled state); static items are plain Views.",
  },
  marker: {
    summary: "Inline state marker: label text always visible, variant only tints it — never a colour-only dot.",
    a11y: ["Label words carry the state (Saved, Overdue, 3 errors); glyph is aria-hidden.", "Plain inline text, never focusable or clickable.", "Announce changes via a surrounding polite live region when needed."],
    agentRules: ['Import { Marker } from the package root.', "label text required; variant default/info/success/warning/danger, sizes sm/md.", "Badge for standalone pills, Alert/Toast for messages; Marker annotates inline."],
    react: `import { Marker } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/feedback.css";\n\n<p>Invoice 1042 <Marker variant="warning" label="Overdue" /></p>`,
    vue: `<script setup>\nimport { Marker } from "@steadyblocks/vue";\n</script>\n<template><p>Invoice 1042 <Marker variant="warning" label="Overdue" /></p></template>`,
    rn: `import { Marker } from "@steadyblocks/react-native";\n\n<Marker variant="warning" label="Overdue" />`,
    rnNote: "Inline View + Text; label is the accessibilityLabel, glyph hidden from assistive tech.",
  },
  direction: {
    summary: "Reading-direction provider: dir ltr/rtl on the subtree, useDirection for descendants, logical sides flip.",
    a11y: ["Sets the dir attribute so text order and logical CSS follow reading direction; pair with lang.", "No Tab stops, no key changes; DOM stays in reading order under rtl.", "Nested providers override only their subtree."],
    agentRules: ['Import { DirectionProvider, useDirection } from the package root.', "dir ltr/rtl from the locale, set once at the root; nest only for embedded opposite-direction content with lang.", "Prefer logical inline-start/end styling; flip only directional glyphs."],
    react: `import { DirectionProvider, useDirection } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/feedback.css";\n\n<DirectionProvider dir="rtl" lang="ar"><p>مرحبا بالعالم</p></DirectionProvider>`,
    vue: `<script setup>\nimport { DirectionProvider, useDirection } from "@steadyblocks/vue";\n</script>\n<template><DirectionProvider dir="rtl" lang="ar"><p>مرحبا بالعالم</p></DirectionProvider></template>`,
    rn: `import { DirectionProvider, useDirection } from "@steadyblocks/react-native";\n\n<DirectionProvider dir="rtl">{/* subtree */}</DirectionProvider>`,
    rnNote: "Context + Yoga direction, defaults from I18nManager.isRTL; never calls I18nManager.forceRTL (app startup + reload decision).",
  },
  toast: {
    summary: "Notification stack with queue: polite/assertive live regions, labelled dismiss, pause on hover/focus.",
    a11y: ["Each toast is its own live region: status/polite for info/success, alert/assertive for warning/danger, aria-atomic.", "Dismiss labelled Dismiss notification: <title>; action keeps its own label; Escape inside dismisses.", "Timer pauses on hover/focus and resumes; maxToasts visible, extras queue FIFO; reduced motion respected."],
    agentRules: ['Import { ToastProvider, useToast } from the package root.', "One provider at the root; toast({ title, variant, duration, actionLabel, onAction }); same id replaces.", "duration 0 = persistent for must-act messages; coalesce bursts into one summary."],
    react: `import { ToastProvider, useToast } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/feedback.css";\n\n<ToastProvider position="bottom-end" maxToasts={3}>{/* app */}</ToastProvider>\n// below: const { toast } = useToast(); toast({ title: "Project saved", variant: "success" });`,
    vue: `<script setup>\nimport { ToastProvider, useToast } from "@steadyblocks/vue";\n</script>\n<template><ToastProvider position="bottom-end" :max-toasts="3"><!-- app --></ToastProvider></template>`,
    rn: `import { ToastProvider, useToast } from "@steadyblocks/react-native";\n\n<ToastProvider position="bottom-end" maxToasts={3}>{/* app */}</ToastProvider>`,
    rnNote: "Polite/assertive live-region Views; 44dp dismiss/action Pressables; timer pauses while a control is focused/pressed (no hover).",
  },

  calendar: {
    summary: "Month grid date picker: role=grid, roving tabindex, ISO yyyy-mm-dd dates, min/max/disabled days.",
    a11y: ["Grid labelled by label + month; columnheader weekdays; gridcell aria-selected; day buttons labelled with the full date.", "One Tab stop: arrows/Home/End/PageUp/PageDown move, Enter selects; today is aria-current=date plus a ring.", "Previous/next month buttons; month heading and selected date announce politely."],
    agentRules: ['Import { Calendar } from the package root.', "value/onValueChange or v-model (ISO yyyy-mm-dd); month/onMonthChange or v-model:month; min/max/disabledDates.", "weekStartsOn 0/1 and locale; pair with a text summary of the chosen date."],
    react: `import { Calendar } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<Calendar label="Choose a delivery date" value={date} onValueChange={setDate} min="2026-12-01" disabledDates={["2026-12-25"]} />`,
    vue: `<script setup>\nimport { Calendar } from "@steadyblocks/vue";\n</script>\n<template><Calendar label="Choose a delivery date" v-model="date" min="2026-12-01" /></template>`,
    rn: `import { Calendar } from "@steadyblocks/react-native";\n\n<Calendar label="Choose a delivery date" value={date} onValueChange={setDate} />`,
    rnNote: "44dp day Pressables with selected/disabled state and full-date labels; previous/next month Pressables; no grid keyboard model.",
  },
  carousel: {
    summary: "One visible slide with previous/next and dot controls; position announced as Slide n of m.",
    a11y: ["Region aria-roledescription=carousel with a label; slides are groups labelled Slide n of m: title; inactive slides hidden.", "Dots are roving-tabindex buttons (arrows/Home/End select); polite live region announces changes, focus never moves.", "Autoplay opt-in with Pause button, pauses on hover/focus, off under reduced motion."],
    agentRules: ['Import { Carousel } from the package root.', "label + items=[{ id, title, description }] (renderItem/item slot); index/onIndexChange or v-model:index; loop wraps.", "Keep essential content outside the carousel; hidden slides are not read until shown."],
    react: `import { Carousel } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<Carousel label="Featured projects" items={items} />`,
    vue: `<script setup>\nimport { Carousel } from "@steadyblocks/vue";\n</script>\n<template><Carousel label="Featured projects" :items="items" v-model:index="index" /></template>`,
    rn: `import { Carousel } from "@steadyblocks/react-native";\n\n<Carousel label="Featured projects" items={items} />`,
    rnNote: "Current slide View with Slide n of m label; 44dp previous/next/dot Pressables; swipe not implemented.",
  },
  combobox: {
    summary: "Filterable single-select: combobox input over a listbox with result-count announcements.",
    a11y: ["Input role=combobox, aria-expanded/controls/autocomplete=list, aria-activedescendant highlights while focus stays in the input.", "Listbox options carry aria-selected; polite live region announces match counts; empty state is text.", "Typing filters; arrows/Home/End move, Enter commits, Escape restores the selected label."],
    agentRules: ['Import { Combobox } from the package root.', "Visible label required; options value/label (+description/group/keywords/disabled); value/onValueChange or v-model.", "Typed text matching no option never becomes a value; emptyText names the no-match state."],
    react: `import { Combobox } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<Combobox label="Framework" options={options} value={value} onValueChange={setValue} emptyText="No frameworks match" />`,
    vue: `<script setup>\nimport { Combobox } from "@steadyblocks/vue";\n</script>\n<template><Combobox label="Framework" :options="options" v-model="value" empty-text="No frameworks match" /></template>`,
    rn: `import { Combobox } from "@steadyblocks/react-native";\n\n<Combobox label="Framework" options={options} value={value} onValueChange={setValue} />`,
    rnNote: "TextInput filter over radio-role option Pressables (44dp, selected state); no aria-activedescendant on native.",
  },
  command: {
    summary: "Command palette: modal dialog, search combobox, grouped command listbox, optional Cmd/Ctrl+K.",
    a11y: ["Native dialog labelled by title; search combobox with aria-activedescendant over a grouped listbox.", "Focus to search on open, trapped while open, returns to trigger on close; Escape runs nothing.", "No matches shows emptyText and announces it; shortcut hints are decorative."],
    agentRules: ['Import { Command } from the package root.', "title + items=[{ id, label, group, keywords, shortcut, disabled }] + onSelect/@select; triggerLabel or open/onOpenChange (v-model:open).", "Labels are outcome verbs; every command reachable outside the palette; check Cmd/Ctrl+K clashes."],
    react: `import { Command } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<Command title="Command palette" items={items} triggerLabel="Open command palette" shortcut onSelect={run} />`,
    vue: `<script setup>\nimport { Command } from "@steadyblocks/vue";\n</script>\n<template><Command title="Command palette" :items="items" trigger-label="Open command palette" @select="run" /></template>`,
    rn: `import { Command } from "@steadyblocks/react-native";\n\n<Command title="Command palette" items={items} triggerLabel="Open command palette" onSelect={run} />`,
    rnNote: "Modal palette with TextInput filter and 44dp command Pressables; Android back closes without selecting.",
  },
  resizable: {
    summary: "Split panels with separator handles: drag or keyboard, size announced as a percentage.",
    a11y: ["Handles are focusable separators with aria-orientation, aria-label Resize <panel>, aria-valuenow percent and valuetext.", "Arrows resize 2 percent, PageUp/PageDown 10, Home/End to min/max; pointer drag resizes live.", "Panels are labelled regions; minSize keeps content usable."],
    agentRules: ['Import { Resizable } from the package root (ResizablePanelGroup alias).', "label + direction + panels=[{ id, label, defaultSize, minSize, maxSize }] percent; sizes/onSizesChange or v-model:sizes.", "Never make essential content reachable only by dragging."],
    react: `import { Resizable } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<Resizable label="Editor layout" panels={panels} />`,
    vue: `<script setup>\nimport { Resizable } from "@steadyblocks/vue";\n</script>\n<template><Resizable label="Editor layout" :panels="panels" v-model:sizes="sizes" /></template>`,
    rn: `import { Resizable } from "@steadyblocks/react-native";\n\n<Resizable label="Editor layout" panels={panels} />`,
    rnNote: "Flex Views; adjustable 44dp handle Pressables with increment/decrement actions, value text and drag.",
  },

  chart: {
    summary: "Labelled figure with bar/column visual and a full data-table alternative — never colour-only.",
    a11y: ["Figure labelled by its title; bars are aria-hidden decoration.", "A real data table (caption, scope headers, every value in text) always renders; summary names highest/lowest.", "No hover-only values and no extra Tab stops."],
    agentRules: ['Import { Chart } from the package root.', "title + data=[{ label, value, description }], type bar/column, unit names the measure.", "Never hide the data table — it is the accessible alternative."],
    react: `import { Chart } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\n\n<Chart title="Signups by week" unit="signups" data={data} />`,
    vue: `<script setup>\nimport { Chart } from "@steadyblocks/vue";\n</script>\n<template><Chart title="Signups by week" unit="signups" :data="data" /></template>`,
    rn: `import { Chart } from "@steadyblocks/react-native";\n\n<Chart title="Signups by week" unit="signups" data={data} />`,
    rnNote: "Bar Views beside a label/value text row per point, summary as text; no SVG/canvas dependency.",
  },
  "code-block": {
    summary: "pre/code with language label header and an announced copy button; no highlighting dependency bundled.",
    a11y: ["Header names title and language in text; code is real text, never an image.", "Copy button labelled Copy code: <title>; Copied/failed announced politely.", "Scrollable pre is keyboard-focusable and labelled; line numbers aria-hidden."],
    agentRules: ['Import { CodeBlock } from the package root.', "code is the exact string; language names the syntax; title names the snippet.", "Never put secrets in samples."],
    react: `import { CodeBlock } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\n\n<CodeBlock title="install.ts" language="ts" code={code} />`,
    vue: `<script setup>\nimport { CodeBlock } from "@steadyblocks/vue";\n</script>\n<template><CodeBlock title="install.ts" language="ts" :code="code" /></template>`,
    rn: `import { CodeBlock } from "@steadyblocks/react-native";\n\n<CodeBlock title="install.ts" language="ts" code={code} onCopy={copy} />`,
    rnNote: "Selectable monospace Text; copy delegates to onCopy (the app owns its clipboard).",
  },
  "data-table": {
    summary: "Data-driven table: aria-sort headers, checkbox selection, filter and pagination.",
    a11y: ["Native table with caption; sortable headers are buttons with aria-sort on the sorted th only.", "Row checkboxes labelled Select row <name>; selected rows carry a Selected text cue.", "Labelled filter, polite counts, Page n of m; empty state is explicit."],
    agentRules: ['Import { DataTable } from the package root.', "label + columns=[{ key, label, sortable }] + rows=[{ id, cells }]; searchable/selectable/pageSize opt in.", "Sort/selection/page controlled or default* uncontrolled; client-side over rows given."],
    react: `import { DataTable } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\n\n<DataTable label="Projects" columns={columns} rows={rows} searchable selectable pageSize={10} />`,
    vue: `<script setup>\nimport { DataTable } from "@steadyblocks/vue";\n</script>\n<template><DataTable label="Projects" :columns="columns" :rows="rows" searchable selectable :page-size="10" /></template>`,
    rn: `import { DataTable } from "@steadyblocks/react-native";\n\n<DataTable label="Projects" columns={columns} rows={rows} searchable selectable pageSize={10} />`,
    rnNote: "Horizontal ScrollView of row Views; 44dp sort/page/checkbox Pressables with checked state.",
  },
  "date-picker": {
    summary: "Form date field: visible label, native date input, Calendar popover enhancement.",
    a11y: ["Native date input is primary — platform picker and typing always work.", "Calendar toggle aria-haspopup/expanded/controls; Escape closes, focus returns.", "Error text names the constraint (aria-describedby, aria-invalid, role=alert); chosen date shown in words."],
    agentRules: ['Import { DatePicker } from the package root.', "label required; value/onValueChange or v-model ISO yyyy-mm-dd; min/max/disabledDates.", "DatePicker for form fields, Calendar alone for inline picking."],
    react: `import { DatePicker } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\nimport "@steadyblocks/tokens/advanced-inputs.css";\n\n<DatePicker label="Delivery date" value={date} onValueChange={setDate} required />`,
    vue: `<script setup>\nimport { DatePicker } from "@steadyblocks/vue";\n</script>\n<template><DatePicker label="Delivery date" v-model="date" required /></template>`,
    rn: `import { DatePicker } from "@steadyblocks/react-native";\n\n<DatePicker label="Delivery date" value={date} onValueChange={setDate} required />`,
    rnNote: "yyyy-mm-dd TextInput plus toggle revealing Calendar 44dp day Pressables; no native picker dependency.",
  },
  questionnaire: {
    summary: "Stepped questions: one fieldset/legend per step, progress text plus bar, required validation.",
    a11y: ["Native radio group/checkboxes/textarea inside fieldset with the question as legend.", "Progress is Question n of m text plus progressbar aria-valuenow — never a bar alone.", "Required unanswered step blocks Next with a role=alert message."],
    agentRules: ['Import { Questionnaire } from the package root.', "title + questions=[{ id, label, type, options, required }]; answers/step controlled or default*.", "onSubmit/@submit receives final answers; scoring/branching belongs to the app."],
    react: `import { Questionnaire } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\n\n<Questionnaire title="Onboarding questions" questions={questions} onSubmit={save} />`,
    vue: `<script setup>\nimport { Questionnaire } from "@steadyblocks/vue";\n</script>\n<template><Questionnaire title="Onboarding questions" :questions="questions" @submit="save" /></template>`,
    rn: `import { Questionnaire } from "@steadyblocks/react-native";\n\n<Questionnaire title="Onboarding questions" questions={questions} onSubmit={save} />`,
    rnNote: "Radio/checkbox Pressables 44dp with checked state, TextInput for text, progress text + bar.",
  },
  sidebar: {
    summary: "Nav landmark with grouped links/buttons, current-page marking and collapse toggle.",
    a11y: ["nav landmark with label; group headings + lists; href items are links, others buttons.", "One current item: aria-current=page plus a Current text cue; badges are text.", "Collapse toggle aria-expanded; collapsed items keep full accessible names."],
    agentRules: ['Import { Sidebar } from the package root.', "label + groups=[{ id, label, items: [{ id, label, href, current, badge, icon }] }]; icon is a name or homeIcon definition.", "Mark current from the router; collapsed/onCollapsedChange or v-model:collapsed."],
    react: `import { Sidebar } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/final-components.css";\n\n<Sidebar label="Primary" title="Steadyblocks" groups={groups} />`,
    vue: `<script setup>\nimport { Sidebar } from "@steadyblocks/vue";\n</script>\n<template><Sidebar label="Primary" title="Steadyblocks" :groups="groups" /></template>`,
    rn: `import { Sidebar } from "@steadyblocks/react-native";\n\n<Sidebar label="Primary" title="Steadyblocks" groups={groups} />`,
    rnNote: "Link/button Pressables 44dp, selected state on current item; no drawer/gesture behaviour bundled.",
  },

};

const MCP_TOOLS = {
  detect_framework: "Detect the framework from package.json before suggesting any import. react-native/expo wins over react; svelte/angular/solid are detected with no adapter yet.",
  list_components: "Components with variants, sizes, states and per-framework availability.",
  get_component: "Core spec (states, ARIA, keyboard, agent rules) plus, per framework, the exact import line, CSS imports and install command.",
  get_tokens: "Real token values for a palette/mode: semantic tokens, native tokens, CSS variables and scales.",
  install_component: "Install plan only — exact command, import and setup steps, executes: false. It never runs installs or edits files.",
  check_accessibility: "Static check of a usage snippet or prop config against the core spec rules. Not a full DOM audit.",
  migration_plan: "Not implemented yet — returns a structured not_yet_implemented result describing what exists today and the manual adoption path.",
  upgrade_diff: "Not implemented yet — only 0.1.0 is released so far, so there is no earlier version to diff against. Returns a structured not_yet_implemented result.",
};

const FRAMEWORKS = [
  ["react", "React"],
  ["vue", "Vue"],
  ["react-native", "React Native"],
];

const NAV = [
  ["", "Home"],
  ["getting-started/", "Getting started"],
  ["theming/", "Theming"],
  ["components/", "Components"],
  ["react-native/", "React Native"],
  ["accessibility/", "Accessibility"],
  ["agents/", "Agents & MCP"],
];

const code = (text) => `<pre><code>${esc(text)}</code></pre>`;
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const pills = (items) => items.map((i) => `<span class="pill">${esc(i)}</span>`).join(" ");

function availability(component) {
  return FRAMEWORKS.map(([key, label]) => {
    const pkg = component.implementations[key];
    return pkg
      ? `<span class="pill">${esc(label)}: <code>${esc(pkg)}</code></span>`
      : `<span class="pill pill--muted">${esc(label)}: not yet</span>`;
  }).join(" ");
}

function availabilityTable(registry, prefix) {
  const rows = registry.components
    .map((c) => {
      const cells = FRAMEWORKS.map(([key]) =>
        c.implementations[key] ? `<td>Yes — <code>${esc(c.implementations[key])}</code></td>` : "<td>Not yet</td>",
      ).join("");
      return `<tr><th scope="row"><a href="${prefix}components/${esc(c.name)}/">${esc(titleCase(c.name))}</a></th>${cells}<td>${esc(c.status)}</td></tr>`;
    })
    .join("");
  return `<table><thead><tr><th scope="col">Component</th><th scope="col">React</th><th scope="col">Vue</th><th scope="col">React Native</th><th scope="col">Status</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// --- Live demos: real class contract + real token/component CSS -------------

function buttonDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — variants</p>
<div class="demo__row">
<button type="button" class="sb-button sb-button--primary sb-button--md">Save changes</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md">Cancel</button>
<button type="button" class="sb-button sb-button--ghost sb-button--md">Skip</button>
<button type="button" class="sb-button sb-button--danger sb-button--md">Delete project</button>
</div>
<p class="demo__label" style="margin-top:1.25rem">Sizes &amp; states</p>
<div class="demo__row">
<button type="button" class="sb-button sb-button--primary sb-button--sm">Small</button>
<button type="button" class="sb-button sb-button--primary sb-button--md">Medium</button>
<button type="button" class="sb-button sb-button--primary sb-button--lg">Large</button>
<button type="button" class="sb-button sb-button--primary sb-button--md" disabled aria-busy="true"><span class="sb-button__spinner" aria-hidden="true"></span>Saving</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md" disabled>Disabled</button>
<button type="button" class="sb-button sb-button--ghost sb-button--md" aria-label="Close">×</button>
</div></div>`;
}

function inputDemo() {
  return `<div class="demo"><p class="demo__label">Live demo</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-field__label" for="demo-email">Email <span class="sb-field__required" aria-hidden="true">*</span></label>
<p class="sb-field__description" id="demo-email-description">Work email only.</p>
<input class="sb-input sb-input--md" id="demo-email" type="email" autocomplete="email" required aria-describedby="demo-email-description">
</div>
<div class="sb-field">
<label class="sb-field__label" for="demo-name">Display name</label>
<input class="sb-input sb-input--md" id="demo-name" type="text" autocomplete="name" aria-invalid="true" aria-describedby="demo-name-error">
<p class="sb-field__error" id="demo-name-error" role="alert">Enter a display name.</p>
</div>
<div class="sb-field">
<label class="sb-field__label" for="demo-plan">Plan (read-only)</label>
<input class="sb-input sb-input--md" id="demo-plan" type="text" value="Level" readonly>
</div>
<div class="sb-field">
<label class="sb-field__label" for="demo-coupon">Coupon (disabled)</label>
<input class="sb-input sb-input--md" id="demo-coupon" type="text" disabled>
</div>
</div></div>`;
}

function dialogDemo() {
  return `<div class="demo"><p class="demo__label">Live demo</p>
<p>Open the real native dialog. Escape or the backdrop closes it, Tab cycles inside, and focus returns to the button.</p>
<div class="demo__row"><button type="button" class="sb-button sb-button--danger sb-button--md" data-open-dialog="demo-dialog">Delete project…</button></div>
<noscript><p class="notice">The dialog demo needs JavaScript to open; the markup below is exactly what the adapters render.</p></noscript>
<dialog class="sb-dialog sb-dialog--md" id="demo-dialog" aria-modal="true" aria-labelledby="demo-dialog-title" aria-describedby="demo-dialog-description">
<div class="sb-dialog__header"><div>
<h2 class="sb-dialog__title" id="demo-dialog-title">Delete project?</h2>
<p class="sb-dialog__description" id="demo-dialog-description">This cannot be undone.</p>
</div><button type="button" class="sb-dialog__close" aria-label="Close dialog" data-close-dialog><span aria-hidden="true">×</span></button></div>
<div class="sb-dialog__body"><p>Body content goes here.</p></div>
<div class="sb-dialog__footer">
<button type="button" class="sb-button sb-button--secondary sb-button--md" data-close-dialog>Cancel</button>
<button type="button" class="sb-button sb-button--danger sb-button--md" data-close-dialog>Delete project</button>
</div></dialog></div>`;
}

function cardDemo(prefix) {
  const card = (variant, title, body) => `<article class="sb-card sb-card--${variant}">
<div class="sb-card__header"><h2 class="sb-card__title">${esc(title)}</h2>
<p class="sb-card__description">Variant: ${esc(variant)}</p></div>
<div class="sb-card__content">${esc(body)}</div>
<div class="sb-card__footer"><button type="button" class="sb-button sb-button--secondary sb-button--md">Use theme</button></div></article>`;
  return `<div class="demo"><p class="demo__label">Live demo — variants</p>
<div class="demo__grid">
${card("elevated", "Level", "4 curated palettes × light/dark, comfort-tuned.")}
${card("outlined", "Harbour", "Softened surfaces, no pure black.")}
${card("flat", "Indigo Studio", "Semantic tokens only, never hard-coded colours.")}
</div>
<p class="demo__label" style="margin-top:1.25rem">Whole-card link (stretched link)</p>
<article class="sb-card sb-card--outlined">
<div class="sb-card__header"><h2 class="sb-card__title"><a class="sb-card__link" href="${prefix}theming/">Read the theming guide</a></h2>
<p class="sb-card__description">One real link covers the card; the card itself is never a click target. Tab to it and the focus ring wraps the card.</p></div>
<div class="sb-card__content">Other controls inside stay above the link.</div>
<div class="sb-card__footer"><button type="button" class="sb-button sb-button--ghost sb-button--md">Secondary action</button></div>
</article></div>`;
}


function badgeDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — variants</p>
<div class="demo__row">
<span class="sb-badge sb-badge--default">Default</span>
<span class="sb-badge sb-badge--secondary">Secondary</span>
<span class="sb-badge sb-badge--outline">Outline</span>
<span class="sb-badge sb-badge--success">Passed</span>
<span class="sb-badge sb-badge--warning">Pending</span>
<span class="sb-badge sb-badge--danger">Failed</span>
</div></div>`;
}
function avatarDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — initials fallback, sizes</p>
<div class="demo__row">
<span class="sb-avatar sb-avatar--sm" role="img" aria-label="Alex Rivera"><span aria-hidden="true">AR</span></span>
<span class="sb-avatar sb-avatar--md" role="img" aria-label="Ada Lovelace"><span aria-hidden="true">AL</span></span>
<span class="sb-avatar sb-avatar--lg" role="img" aria-label="Grace Hopper"><span aria-hidden="true">GH</span></span>
</div></div>`;
}
function separatorDemo() {
  return `<div class="demo"><p class="demo__label">Live demo</p>
<p>Above the divider</p>
<div class="sb-separator sb-separator--horizontal" aria-hidden="true"></div>
<p>Below the divider</p>
<div class="demo__row" style="height:2.5rem"><span>Left</span><div class="sb-separator sb-separator--vertical" aria-hidden="true"></div><span>Right</span></div></div>`;
}
function skeletonDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — aria-hidden placeholders</p>
<div aria-busy="true" style="display:grid;gap:.625rem;max-width:20rem">
<span class="sb-skeleton sb-skeleton--circular" aria-hidden="true" style="width:2.5rem;height:2.5rem"></span>
<span class="sb-skeleton sb-skeleton--text" aria-hidden="true" style="width:70%"></span>
<span class="sb-skeleton sb-skeleton--text" aria-hidden="true" style="width:45%"></span>
<span class="sb-skeleton sb-skeleton--rectangular" aria-hidden="true" style="height:6rem"></span>
</div></div>`;
}
function spinnerDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — sizes</p>
<div class="demo__row">
<span class="sb-spinner sb-spinner--sm" role="status" aria-label="Loading small"></span>
<span class="sb-spinner sb-spinner--md" role="status" aria-label="Loading"></span>
<span class="sb-spinner sb-spinner--lg" role="status" aria-label="Loading large"></span>
</div></div>`;
}
function progressDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — determinate and indeterminate</p>
<div style="display:grid;gap:1rem;max-width:22.5rem">
<div class="sb-progress" role="progressbar" aria-label="Upload progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" aria-valuetext="40%"><span class="sb-progress__bar" style="width:40%"></span></div>
<div class="sb-progress" role="progressbar" aria-label="Almost done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="92" aria-valuetext="92%"><span class="sb-progress__bar" style="width:92%"></span></div>
<div class="sb-progress sb-progress--indeterminate" role="progressbar" aria-label="Loading projects" aria-valuemin="0" aria-valuemax="100"><span class="sb-progress__bar"></span></div>
</div></div>`;
}

function labelDemo() {
  return `<div class="demo"><p class="demo__label">Live demo</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-label" for="demo-label-email">Email <span class="sb-label__required" aria-hidden="true">*</span></label>
<input class="sb-input sb-input--md" id="demo-label-email" type="email" autocomplete="email" required>
</div>
<label class="sb-label" for="demo-label-coupon" data-disabled="true">Coupon (disabled)</label>
</div></div>`;
}
function textareaDemo() {
  return `<div class="demo"><p class="demo__label">Live demo</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-field__label" for="demo-feedback">Feedback <span class="sb-field__required" aria-hidden="true">*</span></label>
<p class="sb-field__description" id="demo-feedback-description">What worked, what did not?</p>
<textarea class="sb-textarea sb-textarea--md" id="demo-feedback" rows="4" required aria-describedby="demo-feedback-description"></textarea>
</div>
<div class="sb-field">
<label class="sb-field__label" for="demo-feedback-error">Feedback (error)</label>
<textarea class="sb-textarea sb-textarea--md" id="demo-feedback-error" rows="2" aria-invalid="true" aria-describedby="demo-feedback-error-text">Too short</textarea>
<p class="sb-field__error" id="demo-feedback-error-text" role="alert">Tell us a little more (20+ characters).</p>
</div>
</div></div>`;
}
function checkboxDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — Space toggles</p>
<div class="demo__stack">
<label class="sb-check" for="demo-check-updates"><input class="sb-checkbox sb-checkbox--md" type="checkbox" id="demo-check-updates" checked aria-describedby="demo-check-updates-description"><span class="sb-check__text"><span class="sb-check__label">Email me product updates</span><span class="sb-check__description" id="demo-check-updates-description">One email a month, no spam.</span></span></label>
<label class="sb-check" for="demo-check-remember"><input class="sb-checkbox sb-checkbox--md" type="checkbox" id="demo-check-remember"><span class="sb-check__text"><span class="sb-check__label">Remember this device</span></span></label>
<label class="sb-check" for="demo-check-disabled" data-disabled="true"><input class="sb-checkbox sb-checkbox--md" type="checkbox" id="demo-check-disabled" disabled checked><span class="sb-check__text"><span class="sb-check__label">Disabled checked</span></span></label>
</div></div>`;
}
function switchDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — Space toggles, applies immediately</p>
<div class="demo__stack">
<label class="sb-check" for="demo-switch-notifications"><input class="sb-switch sb-switch--md" type="checkbox" role="switch" id="demo-switch-notifications" checked aria-checked="true"><span class="sb-check__text"><span class="sb-check__label">Email notifications</span></span></label>
<label class="sb-check" for="demo-switch-dark"><input class="sb-switch sb-switch--md" type="checkbox" role="switch" id="demo-switch-dark" aria-checked="false"><span class="sb-check__text"><span class="sb-check__label">Dark mode</span></span></label>
<label class="sb-check" for="demo-switch-disabled" data-disabled="true"><input class="sb-switch sb-switch--md" type="checkbox" role="switch" id="demo-switch-disabled" disabled checked aria-checked="true"><span class="sb-check__text"><span class="sb-check__label">Disabled on</span></span></label>
</div></div>`;
}
function radioGroupDemo() {
  return `<div class="demo"><p class="demo__label">Live demo — arrow keys move and select</p>
<fieldset class="sb-radio-group sb-radio-group--vertical" aria-describedby="demo-theme-description">
<legend class="sb-radio-group__legend">Theme <span class="sb-field__required" aria-hidden="true">*</span></legend>
<p class="sb-field__description" id="demo-theme-description">Comfort palettes, light and dark.</p>
<div class="sb-radio-group__options">
<label class="sb-radio-option" for="demo-theme-level"><input class="sb-radio" type="radio" id="demo-theme-level" name="demo-theme" value="level" checked required><span class="sb-check__text"><span class="sb-check__label">Level</span></span></label>
<label class="sb-radio-option" for="demo-theme-harbour"><input class="sb-radio" type="radio" id="demo-theme-harbour" name="demo-theme" value="harbour" required><span class="sb-check__text"><span class="sb-check__label">Harbour</span></span></label>
<label class="sb-radio-option" for="demo-theme-espresso" data-disabled="true"><input class="sb-radio" type="radio" id="demo-theme-espresso" name="demo-theme" value="espresso" disabled required><span class="sb-check__text"><span class="sb-check__label">Espresso (disabled)</span></span></label>
</div>
</fieldset></div>`;
}


function alertDemo(){return `<div class="demo"><p class="demo__label">Live demo</p><div class="demo__stack">
<div role="alert" class="sb-alert sb-alert--danger"><span class="sb-alert__icon" aria-hidden="true">!</span><div class="sb-alert__body"><p class="sb-alert__title">Payment failed</p><p class="sb-alert__description">Check the card details and try again.</p></div></div>
<div role="status" class="sb-alert sb-alert--success"><span class="sb-alert__icon" aria-hidden="true">✓</span><div class="sb-alert__body"><p class="sb-alert__title">Saved</p><p class="sb-alert__description">Your changes are live.</p></div></div>
</div></div>`;}
function accordionDemo(){return `<div class="demo"><p class="demo__label">Live demo</p><div class="sb-accordion">
<div class="sb-accordion__item"><h3 class="sb-accordion__heading"><button type="button" class="sb-accordion__trigger" aria-expanded="true" aria-controls="demo-acc-shipping-content" id="demo-acc-shipping">Shipping<span class="sb-accordion__chevron" aria-hidden="true">▾</span></button></h3><div class="sb-accordion__content" role="region" aria-labelledby="demo-acc-shipping" id="demo-acc-shipping-content">Ships in 2–3 working days.</div></div>
<div class="sb-accordion__item"><h3 class="sb-accordion__heading"><button type="button" class="sb-accordion__trigger" aria-expanded="false" aria-controls="demo-acc-returns-content" id="demo-acc-returns">Returns<span class="sb-accordion__chevron" aria-hidden="true">▸</span></button></h3><div class="sb-accordion__content" role="region" aria-labelledby="demo-acc-returns" id="demo-acc-returns-content" hidden>30-day returns.</div></div>
</div></div>`;}
function collapsibleDemo(){return `<div class="demo"><p class="demo__label">Live demo</p><div class="sb-collapsible"><button type="button" class="sb-collapsible__trigger sb-accordion__trigger" aria-expanded="true" aria-controls="demo-col-content" id="demo-col">Advanced options<span class="sb-accordion__chevron" aria-hidden="true">▾</span></button><div class="sb-collapsible__content sb-accordion__content" role="region" aria-labelledby="demo-col" id="demo-col-content">Retry count, timeout and region overrides live here.</div></div></div>`;}
function tabsDemo(){return `<div class="demo"><p class="demo__label">Live demo</p><div class="sb-tabs"><div class="sb-tabs__list" role="tablist" aria-label="Settings"><button type="button" role="tab" class="sb-tabs__trigger" aria-selected="true" aria-controls="demo-tab-general" id="demo-tab-general-trigger">General</button><button type="button" role="tab" class="sb-tabs__trigger" aria-selected="false" aria-controls="demo-tab-billing" id="demo-tab-billing-trigger" tabindex="-1">Billing</button></div><div class="sb-tabs__content" role="tabpanel" aria-labelledby="demo-tab-general-trigger" id="demo-tab-general" tabindex="0">Workspace name and timezone.</div><div class="sb-tabs__content" role="tabpanel" aria-labelledby="demo-tab-billing-trigger" id="demo-tab-billing" tabindex="0" hidden>Plan and invoices.</div></div></div>`;}
function toggleDemo(){return `<div class="demo"><p class="demo__label">Live demo</p><div class="demo__row"><button type="button" class="sb-toggle sb-toggle--default sb-toggle--md" aria-pressed="true" aria-label="Bold">B</button><button type="button" class="sb-toggle sb-toggle--outline sb-toggle--md" aria-pressed="false" aria-label="Italic">I</button><button type="button" class="sb-toggle sb-toggle--ghost sb-toggle--md" aria-pressed="false" disabled aria-label="Underline">U</button></div></div>`;}

function aspectRatioDemo(){return `<div class="demo"><p class="demo__label">Live demo — reserved boxes, no layout shift</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;max-width:45rem">
<div class="sb-aspect-ratio" style="aspect-ratio:16 / 9"><div style="display:flex;align-items:center;justify-content:center;color:var(--sb-muted)">16/9</div></div>
<div class="sb-aspect-ratio" style="aspect-ratio:4 / 3"><div style="display:flex;align-items:center;justify-content:center;color:var(--sb-muted)">4/3</div></div>
<div class="sb-aspect-ratio" style="aspect-ratio:1 / 1"><div style="display:flex;align-items:center;justify-content:center;color:var(--sb-muted)">1/1</div></div>
</div></div>`;}
function breadcrumbDemo(prefix){return `<div class="demo"><p class="demo__label">Live demo</p>
<nav aria-label="Breadcrumb" class="sb-breadcrumb"><ol class="sb-breadcrumb__list">
<li class="sb-breadcrumb__item"><a class="sb-breadcrumb__link" href="${prefix}">Home</a></li>
<li role="presentation" aria-hidden="true" class="sb-breadcrumb__separator">/</li>
<li class="sb-breadcrumb__item"><a class="sb-breadcrumb__link" href="${prefix}components/">Components</a></li>
<li role="presentation" aria-hidden="true" class="sb-breadcrumb__separator">/</li>
<li class="sb-breadcrumb__item"><span class="sb-breadcrumb__ellipsis"><span aria-hidden="true">…</span><span class="sb-sr-only">More pages</span></span></li>
<li role="presentation" aria-hidden="true" class="sb-breadcrumb__separator">/</li>
<li class="sb-breadcrumb__item"><span aria-current="page" class="sb-breadcrumb__page">Breadcrumb</span></li>
</ol></nav></div>`;}
function buttonGroupDemo(){return `<div class="demo"><p class="demo__label">Live demo — attached borders</p>
<div class="demo__row">
<div role="group" aria-label="Text alignment" aria-orientation="horizontal" class="sb-button-group sb-button-group--horizontal">
<button type="button" class="sb-button sb-button--secondary sb-button--md" aria-pressed="true">Left</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md">Center</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md">Right</button>
</div>
<div role="group" aria-label="View options" aria-orientation="vertical" class="sb-button-group sb-button-group--vertical">
<button type="button" class="sb-button sb-button--secondary sb-button--md">List</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md">Grid</button>
<button type="button" class="sb-button sb-button--secondary sb-button--md" disabled>Map</button>
</div>
</div></div>`;}
function kbdDemo(){return `<div class="demo"><p class="demo__label">Live demo</p>
<p>Open the command palette with <span class="sb-kbd-group"><kbd class="sb-kbd sb-kbd--md" aria-label="Command">⌘</kbd><span aria-hidden="true">+</span><kbd class="sb-kbd sb-kbd--md">K</kbd></span>, press <kbd class="sb-kbd sb-kbd--sm">Esc</kbd> to close, or <kbd class="sb-kbd sb-kbd--lg">Enter</kbd> to confirm.</p></div>`;}
function typographyDemo(){return `<div class="demo"><p class="demo__label">Live demo — the scale</p>
<div style="display:grid;gap:.75rem">
<p class="sb-typography sb-typography--h2">Heading 2, rendered as a paragraph here so the page outline stays honest</p>
<p class="sb-typography sb-typography--lead">Lead text introduces a section in larger, muted type.</p>
<p class="sb-typography sb-typography--body">Body text keeps a readable 65ch measure and comfortable leading in every palette, light or dark.</p>
<p class="sb-typography sb-typography--small">Small text for captions.</p>
<p class="sb-typography sb-typography--muted">Muted supporting detail, still AA contrast.</p>
<p class="sb-typography sb-typography--body">Inline code: <code class="sb-typography sb-typography--code">import { Typography } from "@steadyblocks/react"</code></p>
</div></div>`;}

function popoverDemo(){return `<div class="demo"><p class="demo__label">Live demo — click, Escape or click outside</p>
<div class="sb-popover" data-sb-overlay>
<button type="button" class="sb-popover__trigger" id="demo-popover-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-popover-content" data-sb-overlay-trigger>Filters</button>
<div class="sb-popover__content sb-overlay--bottom sb-overlay--align-start" id="demo-popover-content" role="dialog" aria-labelledby="demo-popover-trigger" data-state="closed" data-sb-overlay-content hidden>
<p style="margin-top:0">Non-modal panel. Tab moves through it and on; Escape closes and returns focus.</p>
<button type="button" class="sb-popover__trigger" data-sb-overlay-close>Done</button>
</div></div>
<noscript><p class="notice">The popover demo needs JavaScript to open; the markup is exactly what the adapters render.</p></noscript></div>`;}
function tooltipDemo(){return `<div class="demo"><p class="demo__label">Live demo — hover or Tab to the trigger, Escape hides</p>
<div style="padding:2.5rem 0 .5rem"><span class="sb-tooltip" data-sb-overlay="hover">
<button type="button" class="sb-tooltip__trigger" id="demo-tooltip-trigger" aria-describedby="demo-tooltip-content" aria-label="Save">Save</button>
<span class="sb-tooltip__content sb-overlay--top sb-overlay--align-center" id="demo-tooltip-content" role="tooltip" data-state="closed" data-sb-overlay-content hidden>Save changes</span>
</span></div>
<noscript><p class="notice">The tooltip demo needs JavaScript; the hint text is "Save changes".</p></noscript></div>`;}
function hoverCardDemo(prefix){return `<div class="demo"><p class="demo__label">Live demo — hover or Tab to the link</p>
<p style="padding:1rem 0 7rem">Built by <span class="sb-hover-card" data-sb-overlay="hover">
<a class="sb-hover-card__trigger" id="demo-hover-trigger" href="${prefix}components/hover-card/" aria-expanded="false" aria-controls="demo-hover-content">@alex</a>
<span class="sb-hover-card__content sb-overlay--bottom sb-overlay--align-start" id="demo-hover-content" role="dialog" aria-labelledby="demo-hover-trigger" data-state="closed" data-sb-overlay-content hidden>
<strong>Alex Rivera</strong><br>Software Engineer — React, Next.js, React Native.<br><a href="${prefix}components/hover-card/">View profile</a>
</span></span> — the link works without the card.</p>
<noscript><p class="notice">The hover card demo needs JavaScript; the link still works.</p></noscript></div>`;}
function sheetDemo(){return `<div class="demo"><p class="demo__label">Live demo — modal edge panel</p>
<p>Open the real native dialog as a sheet. Tab cycles inside, Escape or the overlay closes, focus returns.</p>
<div class="demo__row"><button type="button" class="sb-sheet__trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-sheet" data-open-dialog="demo-sheet">Open filters</button></div>
<noscript><p class="notice">The sheet demo needs JavaScript to open; the markup is exactly what the adapters render.</p></noscript>
<dialog class="sb-sheet__content sb-sheet__content--right" id="demo-sheet" data-sb-modal aria-modal="true" aria-labelledby="demo-sheet-title" aria-describedby="demo-sheet-description">
<div class="sb-sheet__header"><div><h2 class="sb-sheet__title" id="demo-sheet-title">Filters</h2>
<p class="sb-sheet__description" id="demo-sheet-description">Narrow the list.</p></div>
<button type="button" class="sb-sheet__close" aria-label="Close sheet" data-close-dialog><span aria-hidden="true">×</span></button></div>
<div class="sb-sheet__body"><p>Filter controls live here.</p></div>
<div class="sb-sheet__footer"><button type="button" class="sb-sheet__trigger" data-close-dialog>Apply filters</button></div>
</dialog></div>`;}
function drawerDemo(){return `<div class="demo"><p class="demo__label">Live demo — modal bottom panel, handle is visual only</p>
<div class="demo__row"><button type="button" class="sb-drawer__trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-drawer" data-open-dialog="demo-drawer">Actions</button></div>
<noscript><p class="notice">The drawer demo needs JavaScript to open; the markup is exactly what the adapters render.</p></noscript>
<dialog class="sb-drawer__content sb-drawer__content--bottom" id="demo-drawer" data-sb-modal aria-modal="true" aria-labelledby="demo-drawer-title">
<div class="sb-drawer__handle" aria-hidden="true"></div>
<div class="sb-drawer__header"><div><h2 class="sb-drawer__title" id="demo-drawer-title">Actions</h2></div>
<button type="button" class="sb-drawer__close" aria-label="Close drawer" data-close-dialog><span aria-hidden="true">×</span></button></div>
<div class="sb-drawer__body"><p>Share, duplicate or delete. No swipe-to-dismiss yet — Escape, overlay or a button closes.</p></div>
<div class="sb-drawer__footer"><button type="button" class="sb-drawer__trigger" data-close-dialog>Cancel</button></div>
</dialog></div>`;}

function fieldDemo(){return `<div class="demo"><p class="demo__label">Live demo — label, description and error wired to one control</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-field__label" id="demo-field-email-label" for="demo-field-email">Email <span class="sb-field__required" aria-hidden="true">*</span></label>
<p class="sb-field__description" id="demo-field-email-description">Work email only.</p>
<input class="sb-input sb-input--md" id="demo-field-email" type="email" autocomplete="email" required aria-invalid="true" aria-describedby="demo-field-email-description demo-field-email-error">
<p class="sb-field__error" id="demo-field-email-error" role="alert">Enter a valid work email.</p>
</div>
<div class="sb-field sb-field--horizontal">
<label class="sb-field__label" id="demo-field-workspace-label" for="demo-field-workspace">Workspace</label>
<div class="sb-field__control"><input class="sb-input sb-input--md" id="demo-field-workspace" type="text" value="Steadyblocks"></div>
</div>
</div></div>`;}
function inputGroupDemo(){return `<div class="demo"><p class="demo__label">Live demo — labelled group, decorative and labelled addons</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-field__label" id="demo-price-label" for="demo-price">Price <span class="sb-field__required" aria-hidden="true">*</span></label>
<p class="sb-field__description" id="demo-price-description">Before tax.</p>
<div class="sb-input-group sb-input-group--md" role="group" aria-labelledby="demo-price-label">
<span class="sb-input-group__addon sb-input-group__addon--start"><span aria-hidden="true">$</span><span class="sb-sr-only" id="demo-price-prefix">US dollars</span></span>
<input class="sb-input-group__input" id="demo-price" inputmode="decimal" placeholder="0.00" required aria-describedby="demo-price-description demo-price-prefix">
<span class="sb-input-group__addon sb-input-group__addon--end" aria-hidden="true">USD</span>
</div>
</div>
</div></div>`;}
function inputOtpDemo(){return `<div class="demo"><p class="demo__label">Live demo — one input, paste or type the code</p>
<div class="sb-field">
<label class="sb-field__label" id="demo-otp-label" for="demo-otp">Verification code <span class="sb-field__required" aria-hidden="true">*</span></label>
<p class="sb-field__description" id="demo-otp-description">Enter the 6-digit code. Segments are display only.</p>
<div class="sb-input-otp" data-length="6">
<div class="sb-input-otp__segments" aria-hidden="true"><span class="sb-input-otp__segment sb-input-otp__segment--filled">1</span><span class="sb-input-otp__segment sb-input-otp__segment--filled">2</span><span class="sb-input-otp__segment sb-input-otp__segment--filled">3</span><span class="sb-input-otp__segment"></span><span class="sb-input-otp__segment"></span><span class="sb-input-otp__segment"></span></div>
<input class="sb-input-otp__input" id="demo-otp" type="text" value="123" maxlength="6" required autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]*" aria-describedby="demo-otp-description">
</div>
</div></div>`;}
function nativeSelectDemo(){return `<div class="demo"><p class="demo__label">Live demo — real native select, platform picker</p>
<div class="demo__stack">
<div class="sb-field">
<label class="sb-field__label" id="demo-country-label" for="demo-country">Country <span class="sb-field__required" aria-hidden="true">*</span></label>
<span class="sb-native-select-wrap"><select class="sb-native-select sb-native-select--md" id="demo-country" required>
<option value="" disabled selected>Choose a country</option>
<option value="in">India</option>
<option value="ae">United Arab Emirates</option>
<option value="sg" disabled>Singapore</option>
<option value="us">United States</option>
</select></span>
</div>
</div></div>`;}
function sliderDemo(){return `<div class="demo"><p class="demo__label">Live demo — native range, arrow keys adjust</p>
<div class="sb-slider sb-slider--md">
<div class="sb-slider__header"><label class="sb-field__label" id="demo-volume-label" for="demo-volume">Volume</label><output class="sb-slider__value" for="demo-volume" aria-hidden="true">40%</output></div>
<p class="sb-field__description" id="demo-volume-description">Arrow keys adjust by 5, Home/End jump to the ends.</p>
<input class="sb-slider__input" id="demo-volume" type="range" min="0" max="100" step="5" value="40" aria-valuetext="40%" aria-describedby="demo-volume-description" style="--sb-slider-fill:40%">
</div></div>`;}

function dropdownMenuDemo(){return `<div class="demo"><p class="demo__label">Live demo — click Actions, Escape closes</p>
<div class="sb-dropdown-menu" data-sb-overlay>
<button type="button" class="sb-dropdown-menu__trigger" id="demo-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="demo-menu-content">Actions <span aria-hidden="true">▾</span></button>
<div class="sb-dropdown-menu__content" id="demo-menu-content" data-sb-overlay-content role="menu" aria-labelledby="demo-menu-trigger" hidden>
<div class="sb-dropdown-menu__label">Project</div>
<button type="button" class="sb-dropdown-menu__item" role="menuitem" tabindex="-1">Rename</button>
<button type="button" class="sb-dropdown-menu__item" role="menuitem" tabindex="-1" disabled>Archive (locked)</button>
<hr class="sb-dropdown-menu__separator" aria-hidden="true">
<button type="button" class="sb-dropdown-menu__item sb-dropdown-menu__item--destructive" role="menuitem" tabindex="-1">Delete project</button>
</div>
</div></div>`;}
function selectDemo(){return `<div class="demo"><p class="demo__label">Live demo — custom listbox, grouped options</p>
<div class="sb-select sb-select--md" data-sb-select-demo>
<label class="sb-field__label" id="demo-select-label" for="demo-select-trigger">Country</label>
<button type="button" class="sb-select__trigger" id="demo-select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="demo-select-listbox" aria-labelledby="demo-select-label"><span class="sb-select__value" data-placeholder="true">Choose a country</span><span class="sb-select__chevron" aria-hidden="true">▾</span></button>
<div class="sb-select__content" id="demo-select-listbox" role="listbox" aria-labelledby="demo-select-label" hidden>
<div class="sb-select__group" role="group" aria-label="Asia"><div class="sb-select__group-label" aria-hidden="true">Asia</div>
<div class="sb-select__option" role="option" aria-selected="false" data-value="India"><span class="sb-select__check" aria-hidden="true"></span>India</div>
<div class="sb-select__option" role="option" aria-selected="false" aria-disabled="true" data-value="Singapore"><span class="sb-select__check" aria-hidden="true"></span>Singapore</div></div>
<div class="sb-select__group" role="group" aria-label="Americas"><div class="sb-select__group-label" aria-hidden="true">Americas</div>
<div class="sb-select__option" role="option" aria-selected="false" data-value="United States"><span class="sb-select__check" aria-hidden="true"></span>United States</div></div>
</div>
</div></div>`;}
function tableDemo(){return `<div class="demo"><p class="demo__label">Live demo — caption, sorted header, selected row</p>
<div class="sb-table__wrapper"><table class="sb-table sb-table--md sb-table--striped">
<caption class="sb-table__caption">Projects</caption>
<thead class="sb-table__header"><tr class="sb-table__row"><th scope="col" class="sb-table__head" aria-sort="ascending"><button type="button" class="sb-table__sort" aria-label="Sort by Name, currently ascending">Name <span aria-hidden="true">↑</span></button></th><th scope="col" class="sb-table__head">Status</th></tr></thead>
<tbody class="sb-table__body">
<tr class="sb-table__row" data-selected="true" aria-selected="true"><td class="sb-table__cell">✓ Steadyblocks</td><td class="sb-table__cell">Active</td></tr>
<tr class="sb-table__row"><td class="sb-table__cell">Orbit Forge</td><td class="sb-table__cell">Paused</td></tr>
</tbody>
</table></div></div>`;}
function paginationDemo(){return `<div class="demo"><p class="demo__label">Live demo — page 5 of 10, current page marked</p>
<nav aria-label="Results pages" class="sb-pagination sb-pagination--md"><ul class="sb-pagination__content">
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Previous page"><span aria-hidden="true">‹</span> Previous</button></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Page 1">1</button></li>
<li class="sb-pagination__item"><span class="sb-pagination__ellipsis" aria-hidden="true">…</span></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Page 4">4</button></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Current page, page 5" aria-current="page">5</button></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Page 6">6</button></li>
<li class="sb-pagination__item"><span class="sb-pagination__ellipsis" aria-hidden="true">…</span></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Page 10">10</button></li>
<li class="sb-pagination__item"><button type="button" class="sb-pagination__link" aria-label="Next page">Next <span aria-hidden="true">›</span></button></li>
</ul></nav></div>`;}
function scrollAreaDemo(){return `<div class="demo"><p class="demo__label">Live demo — Tab to the region, arrow keys scroll</p>
<div class="sb-scroll-area sb-scroll-area--vertical" style="max-height:220px">
<div class="sb-scroll-area__viewport" role="region" aria-label="Release notes" tabindex="0" style="max-height:220px">
<p>Release note 1: data and navigation primitives.</p><p>Release note 2: dropdown menu keyboard model.</p><p>Release note 3: grouped select listbox.</p><p>Release note 4: sortable table headers.</p><p>Release note 5: pagination range helper.</p><p>Release note 6: labelled scroll regions.</p><p>Release note 7: real ESLint gate.</p><p>Release note 8: registry at 66 of 66.</p><p>Release note 9: navigation primitives — alert dialog, context menu, menubar, navigation menu, toggle group.</p><p>Release note 10: agent/chat primitives — attachment, bubble, message, message scroller, trace.</p><p>Release note 11: feedback primitives — empty, item, marker, direction, toast.</p><p>Release note 12: advanced inputs — calendar, carousel, combobox, command, resizable.</p><p>Release note 13: final components — chart, code block, data table, date picker, questionnaire, sidebar. Registry complete at 66 of 66.</p><p>Release note 14: icon — 200 stroke icons, individual tree-shakeable exports, searchable catalogue, Sidebar item icons. Registry at 67 of 67.</p>
</div>
</div></div>`;}

function alertDialogDemo(){return `<div class="demo"><p class="demo__label">Live demo — must be answered; Escape cancels, backdrop does not dismiss</p>
<button type="button" class="sb-alert-dialog__trigger" data-open-dialog="demo-alert-dialog" aria-haspopup="dialog">Delete project</button>
<noscript><p class="notice">The alert dialog demo needs JavaScript to open; the markup is exactly what the adapters render.</p></noscript>
<dialog class="sb-alert-dialog__content sb-alert-dialog__content--md sb-alert-dialog__content--destructive" id="demo-alert-dialog" data-sb-modal role="alertdialog" aria-modal="true" aria-labelledby="demo-alert-title" aria-describedby="demo-alert-description">
<h2 class="sb-alert-dialog__title" id="demo-alert-title">Delete this project?</h2>
<p class="sb-alert-dialog__description" id="demo-alert-description">This permanently deletes the project, its files and its history. This cannot be undone.</p>
<div class="sb-alert-dialog__footer">
<button type="button" class="sb-alert-dialog__cancel" data-close-dialog autofocus>Cancel</button>
<button type="button" class="sb-alert-dialog__action sb-alert-dialog__action--destructive" data-close-dialog>Delete project</button>
</div>
</dialog></div>`;}
function contextMenuDemo(){return `<div class="demo"><p class="demo__label">Live demo — right-click or long-press the region (or focus it and press Shift+F10)</p>
<div class="sb-context-menu" data-sb-context-menu>
<div class="sb-context-menu__trigger" tabindex="0" aria-label="Project actions" aria-haspopup="menu" aria-expanded="false" aria-controls="demo-context-content">Project card — context menu region</div>
<div class="sb-context-menu__content" id="demo-context-content" data-sb-overlay-content role="menu" aria-label="Project actions" hidden>
<div class="sb-context-menu__label">Project</div>
<button type="button" class="sb-context-menu__item" role="menuitem" tabindex="-1">Rename</button>
<button type="button" class="sb-context-menu__item" role="menuitem" tabindex="-1" disabled>Archive (locked)</button>
<hr class="sb-context-menu__separator" aria-hidden="true">
<button type="button" class="sb-context-menu__item sb-context-menu__item--destructive" role="menuitem" tabindex="-1">Delete project</button>
</div>
</div></div>`;}
function menubarDemo(){return `<div class="demo"><p class="demo__label">Live demo — Tab in once, ArrowLeft/Right between menus, ArrowDown opens</p>
<div class="sb-menubar sb-menubar--md" role="menubar" aria-label="Project commands" aria-orientation="horizontal" data-sb-menubar>
<div class="sb-menubar__menu">
<button type="button" class="sb-menubar__trigger" id="demo-menubar-file-trigger" role="menuitem" aria-haspopup="menu" aria-expanded="false" aria-controls="demo-menubar-file" tabindex="0">File</button>
<div class="sb-menubar__content" id="demo-menubar-file" role="menu" aria-labelledby="demo-menubar-file-trigger" hidden>
<button type="button" class="sb-menubar__item" role="menuitem" tabindex="-1">New</button>
<hr class="sb-menubar__separator" aria-hidden="true">
<button type="button" class="sb-menubar__item sb-menubar__item--destructive" role="menuitem" tabindex="-1">Delete project</button>
</div></div>
<div class="sb-menubar__menu">
<button type="button" class="sb-menubar__trigger" id="demo-menubar-edit-trigger" role="menuitem" aria-haspopup="menu" aria-expanded="false" aria-controls="demo-menubar-edit" tabindex="-1">Edit</button>
<div class="sb-menubar__content" id="demo-menubar-edit" role="menu" aria-labelledby="demo-menubar-edit-trigger" hidden>
<button type="button" class="sb-menubar__item" role="menuitem" tabindex="-1">Undo</button>
<button type="button" class="sb-menubar__item" role="menuitem" tabindex="-1" disabled>Redo (nothing to redo)</button>
</div></div>
<div class="sb-menubar__menu">
<button type="button" class="sb-menubar__trigger" id="demo-menubar-view-trigger" role="menuitem" aria-haspopup="menu" aria-expanded="false" aria-controls="demo-menubar-view" tabindex="-1">View</button>
<div class="sb-menubar__content" id="demo-menubar-view" role="menu" aria-labelledby="demo-menubar-view-trigger" hidden>
<button type="button" class="sb-menubar__item" role="menuitem" tabindex="-1">Zoom in</button>
</div></div>
</div></div>`;}
function navigationMenuDemo(){return `<div class="demo"><p class="demo__label">Live demo — disclosure panels, real links, Escape closes</p>
<nav aria-label="Main" class="sb-navigation-menu sb-navigation-menu--horizontal" data-sb-navigation-menu>
<ul class="sb-navigation-menu__list">
<li class="sb-navigation-menu__item">
<button type="button" class="sb-navigation-menu__trigger" id="demo-nav-products-trigger" aria-expanded="false" aria-controls="demo-nav-products">Products <span aria-hidden="true">▾</span></button>
<div class="sb-navigation-menu__content" id="demo-nav-products" aria-labelledby="demo-nav-products-trigger" hidden>
<ul>
<li><a class="sb-navigation-menu__link sb-navigation-menu__link--active" href="#steadyblocks" aria-current="page">Steadyblocks (current)</a></li>
<li><a class="sb-navigation-menu__link" href="#orbit">Orbit Forge</a></li>
</ul>
</div></li>
<li class="sb-navigation-menu__item"><a class="sb-navigation-menu__link" href="#docs">Docs</a></li>
</ul>
</nav></div>`;}
function toggleGroupDemo(){return `<div class="demo"><p class="demo__label">Live demo — Tab in once, arrows move focus, Space presses</p>
<div class="sb-toggle-group sb-toggle-group--default sb-toggle-group--md sb-toggle-group--horizontal" role="group" aria-label="Text alignment" data-sb-toggle-group="single">
<button type="button" class="sb-toggle-group__item" aria-pressed="false" tabindex="0">Left</button>
<button type="button" class="sb-toggle-group__item" aria-pressed="true" tabindex="-1">Center</button>
<button type="button" class="sb-toggle-group__item" aria-pressed="false" tabindex="-1">Right</button>
</div>
<div class="sb-toggle-group sb-toggle-group--outline sb-toggle-group--md sb-toggle-group--horizontal" role="group" aria-label="Formatting" data-sb-toggle-group="multiple">
<button type="button" class="sb-toggle-group__item" aria-pressed="true" tabindex="0">Bold</button>
<button type="button" class="sb-toggle-group__item" aria-pressed="false" tabindex="-1">Italic</button>
<button type="button" class="sb-toggle-group__item" aria-pressed="false" tabindex="-1">Underline</button>
</div></div>`;}


function attachmentDemo(){return `<div class="demo"><p class="demo__label">Live demo — metadata as text, remove names the file</p>
<div class="sb-attachment-list" role="group" aria-label="Attachments">
<div class="sb-attachment sb-attachment--ready" role="group" aria-label="Attachment report.pdf" data-status="ready"><span class="sb-attachment__icon" aria-hidden="true">▤</span><span class="sb-attachment__body"><a class="sb-attachment__name sb-attachment__link" href="#report.pdf" download>report.pdf</a><span class="sb-attachment__meta">PDF · 1.5 KB · Ready</span></span><button type="button" class="sb-attachment__remove" aria-label="Remove attachment report.pdf" data-sb-remove-attachment><span aria-hidden="true">×</span></button></div>
<div class="sb-attachment sb-attachment--uploading" role="group" aria-label="Attachment uploading.zip" aria-busy="true" data-status="uploading"><span class="sb-attachment__icon" aria-hidden="true">▤</span><span class="sb-attachment__body"><span class="sb-attachment__name">uploading.zip</span><span class="sb-attachment__meta">ZIP · 5 MB · Uploading, 42%</span></span></div>
<div class="sb-attachment sb-attachment--error" role="group" aria-label="Attachment broken.zip" data-status="error"><span class="sb-attachment__icon" aria-hidden="true">▤</span><span class="sb-attachment__body"><span class="sb-attachment__name">broken.zip</span><span class="sb-attachment__meta" role="alert">Upload failed</span></span></div>
</div></div>`;}
function bubbleDemo(){return `<div class="demo"><p class="demo__label">Live demo — variants and grouped corners inside Message</p>
<div style="display:flex;flex-direction:column;gap:.25rem">
<article class="sb-message sb-message--user" aria-label="Message from You, Read"><header class="sb-message__header"><span class="sb-message__author">You</span><span class="sb-message__status" data-status="read">Read</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--user sb-bubble--end sb-bubble--first">First of three</div></div></article>
<article class="sb-message sb-message--user" aria-label="Message from You"><header class="sb-message__header"><span class="sb-message__author">You</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--user sb-bubble--end sb-bubble--middle">Middle keeps tight corners</div></div></article>
<article class="sb-message sb-message--assistant" aria-label="Message from Steadyblocks agent"><header class="sb-message__header"><span class="sb-message__author">Steadyblocks agent</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--assistant sb-bubble--start sb-bubble--single">Assistant aligns start</div><div class="sb-bubble sb-bubble--tool sb-bubble--start sb-bubble--single">Tool output summary</div></div></article>
</div></div>`;}
function messageDemo(){return `<div class="demo"><p class="demo__label">Live demo — author, time and status in text</p>
<div style="display:flex;flex-direction:column;gap:1rem">
<article class="sb-message sb-message--user" aria-label="Message from You, 10:42, Read"><header class="sb-message__header"><span class="sb-message__author">You</span><time class="sb-message__time" datetime="2026-12-21T10:42:00+05:30">10:42</time><span class="sb-message__status" data-status="read">Read</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--user sb-bubble--end sb-bubble--single">Ship it</div></div></article>
<article class="sb-message sb-message--assistant" aria-label="Message from Steadyblocks agent, Generating response" aria-busy="true"><header class="sb-message__header"><span class="sb-message__author">Steadyblocks agent</span><span class="sb-message__status" data-status="streaming" role="status">Generating response</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--assistant sb-bubble--start sb-bubble--single">Working on it</div></div></article>
<article class="sb-message sb-message--user" aria-label="Message from You, Failed to send"><header class="sb-message__header"><span class="sb-message__author">You</span><span class="sb-message__status" data-status="failed" role="alert">Failed to send</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--user sb-bubble--end sb-bubble--single">This one failed</div><button type="button" class="sb-button sb-button--secondary sb-button--sm">Retry sending</button></div></article>
</div></div>`;}
function messageScrollerDemo(){const rows=Array.from({length:10},(_,i)=>{const user=i%2===0;return `<article class="sb-message sb-message--${user?"user":"assistant"}" aria-label="Message from ${user?"You":"Steadyblocks agent"}"><header class="sb-message__header"><span class="sb-message__author">${user?"You":"Steadyblocks agent"}</span></header><div class="sb-message__content"><div class="sb-bubble sb-bubble--${user?"user":"assistant"} sb-bubble--${user?"end":"start"} sb-bubble--single">Message ${i+1} of 10 — scroll up into history, then use Latest.</div></div></article>`;}).join("\n");return `<div class="demo"><p class="demo__label">Live demo — Tab to the log, arrows scroll, Latest returns</p>
<div class="sb-message-scroller" data-at-bottom="false" data-sb-message-scroller style="max-height:320px">
<div class="sb-message-scroller__viewport" role="log" aria-label="Support conversation" tabindex="0" style="max-height:320px">
${rows}
</div>
<button type="button" class="sb-message-scroller__latest" aria-label="Scroll to latest message" data-sb-scroll-latest><span aria-hidden="true">↓</span> Latest</button>
</div></div>`;}
function traceDemo(){return `<div class="demo"><p class="demo__label">Live demo — summary, status/duration text, expandable detail</p>
<section class="sb-trace" aria-label="Agent trace — fix run" aria-busy="true">
<p class="sb-trace__summary" aria-live="polite">1 of 4 steps succeeded, 1 failed, 1 running, 1 pending · 2 s total</p>
<ol class="sb-trace__steps">
<li class="sb-trace__step sb-trace__step--succeeded" data-status="succeeded"><span class="sb-trace__marker" aria-hidden="true">✓</span><span class="sb-trace__body"><span class="sb-trace__label">Search docs</span><span class="sb-trace__meta">Succeeded · 800 ms</span><span class="sb-trace__description">Found 3 relevant pages</span></span></li>
<li class="sb-trace__step sb-trace__step--failed" data-status="failed"><span class="sb-trace__marker" aria-hidden="true">!</span><span class="sb-trace__body"><span class="sb-trace__label">Write fix</span><span class="sb-trace__meta">Failed · 1.2 s</span><span class="sb-trace__description">Tests failed</span><button type="button" id="demo-trace-write-toggle" class="sb-trace__toggle" aria-expanded="true" aria-controls="demo-trace-write-detail" aria-label="Hide details for Write fix" data-sb-trace-toggle>Hide details</button><div id="demo-trace-write-detail" role="region" aria-labelledby="demo-trace-write-toggle" class="sb-trace__detail">AssertionError: expected registry 55, got 50</div></span></li>
<li class="sb-trace__step sb-trace__step--running" data-status="running"><span class="sb-trace__marker" aria-hidden="true">…</span><span class="sb-trace__body"><span class="sb-trace__label">Retry with fix</span><span class="sb-trace__meta">Running</span></span></li>
<li class="sb-trace__step sb-trace__step--pending" data-status="pending"><span class="sb-trace__marker" aria-hidden="true">·</span><span class="sb-trace__body"><span class="sb-trace__label">Open PR</span><span class="sb-trace__meta">Pending</span></span></li>
</ol>
</section></div>`;}


function emptyDemo(){return `<div class="demo"><p class="demo__label">Live demo — status, heading, recovery action</p>
<div class="sb-empty sb-empty--outline" role="status" aria-labelledby="demo-empty-title" aria-describedby="demo-empty-description" data-variant="outline">
<span class="sb-empty__icon" aria-hidden="true">○</span>
<h2 id="demo-empty-title" class="sb-empty__title">No projects yet</h2>
<p id="demo-empty-description" class="sb-empty__description">Create your first project to get started.</p>
<div class="sb-empty__action"><button type="button" class="sb-empty__action-button" data-sb-empty-action>Create project</button></div>
<p class="demo__label" data-sb-empty-result aria-live="polite"></p>
</div></div>`;}
function itemDemo(){return `<div class="demo"><p class="demo__label">Live demo — link, button and static rows in a real list</p>
<ul aria-label="Projects" class="sb-item-group">
<li data-variant="outline" data-size="md" data-selected="true" class="sb-item sb-item--outline sb-item--md"><div class="sb-item__row"><a class="sb-item__main sb-item__main--link" href="#steadyblocks" aria-current="true"><span class="sb-item__media" aria-hidden="true">W</span><span class="sb-item__content"><span class="sb-item__title">Steadyblocks</span><span class="sb-item__description">Agent-ready components</span><span class="sb-item__meta">Updated today</span><span class="sb-item__selected">✓ Selected</span></span></a><div class="sb-item__actions"><button type="button" class="sb-button sb-button--secondary sb-button--sm">Select</button></div></div></li>
<li data-variant="outline" data-size="md" class="sb-item sb-item--outline sb-item--md"><div class="sb-item__row"><button type="button" class="sb-item__main sb-item__main--button" aria-pressed="false" data-sb-item-button><span class="sb-item__media" aria-hidden="true">O</span><span class="sb-item__content"><span class="sb-item__title">Orbit Forge</span><span class="sb-item__description">Idle merge tycoon</span></span></button></div></li>
<li data-variant="muted" data-size="md" class="sb-item sb-item--muted sb-item--md"><div class="sb-item__row"><div class="sb-item__main sb-item__main--static"><span class="sb-item__content"><span class="sb-item__title">Archived import</span><span class="sb-item__description">Read-only static row — no Tab stop</span></span></div></div></li>
</ul></div>`;}
function markerDemo(){return `<div class="demo"><p class="demo__label">Live demo — state in words, never colour alone</p>
<p>Invoice 1042 <span data-variant="warning" class="sb-marker sb-marker--warning sb-marker--md"><span class="sb-marker__icon" aria-hidden="true">!</span><span class="sb-marker__label">Overdue</span></span></p>
<p>Sync <span data-variant="success" class="sb-marker sb-marker--success sb-marker--md"><span class="sb-marker__icon" aria-hidden="true">✓</span><span class="sb-marker__label">Saved</span></span></p>
<p>Build <span data-variant="danger" class="sb-marker sb-marker--danger sb-marker--md"><span class="sb-marker__icon" aria-hidden="true">×</span><span class="sb-marker__label">3 errors</span></span></p>
<p>Release <span data-variant="info" class="sb-marker sb-marker--info sb-marker--sm"><span class="sb-marker__icon" aria-hidden="true">i</span><span class="sb-marker__label">New</span></span></p>
</div>`;}
function directionDemo(){return `<div class="demo"><p class="demo__label">Live demo — same row, ltr then rtl (logical start/end flip)</p>
<div dir="ltr" data-direction="ltr" class="sb-direction sb-direction--ltr"><ul aria-label="Projects (ltr)" class="sb-item-group"><li class="sb-item sb-item--outline sb-item--md"><div class="sb-item__row"><a class="sb-item__main sb-item__main--link" href="#steadyblocks-ltr"><span class="sb-item__media" aria-hidden="true">W</span><span class="sb-item__content"><span class="sb-item__title">Steadyblocks</span><span class="sb-item__description">Start is left under ltr</span></span></a></div></li></ul></div>
<div dir="rtl" lang="ar" data-direction="rtl" class="sb-direction sb-direction--rtl"><ul aria-label="Projects (rtl)" class="sb-item-group"><li class="sb-item sb-item--outline sb-item--md"><div class="sb-item__row"><a class="sb-item__main sb-item__main--link" href="#steadyblocks-rtl"><span class="sb-item__media" aria-hidden="true">W</span><span class="sb-item__content"><span class="sb-item__title">Steadyblocks</span><span class="sb-item__description">Start is right under rtl — مرحبا</span></span></a></div></li></ul></div>
</div>`;}
function toastDemo(){return `<div class="demo"><p class="demo__label">Live demo — polite + assertive toasts, labelled dismiss (hover/focus pauses in the adapters)</p>
<div role="region" aria-label="Notifications" data-position="bottom-end" class="sb-toast-viewport sb-toast-viewport--bottom-end" style="position:relative;width:auto" data-sb-toast-viewport>
<div role="status" aria-live="polite" aria-atomic="true" data-variant="success" class="sb-toast sb-toast--success"><span class="sb-toast__icon" aria-hidden="true">✓</span><span class="sb-toast__body"><span class="sb-toast__title">Project saved</span></span><button type="button" class="sb-toast__dismiss" aria-label="Dismiss notification: Project saved" data-sb-toast-dismiss><span aria-hidden="true">×</span></button></div>
<div role="alert" aria-live="assertive" aria-atomic="true" data-variant="danger" data-persistent="true" class="sb-toast sb-toast--danger"><span class="sb-toast__icon" aria-hidden="true">×</span><span class="sb-toast__body"><span class="sb-toast__title">Upload failed</span><span class="sb-toast__description">Check your connection and retry.</span><button type="button" class="sb-toast__action">Retry</button></span><button type="button" class="sb-toast__dismiss" aria-label="Dismiss notification: Upload failed" data-sb-toast-dismiss><span aria-hidden="true">×</span></button></div>
</div>
<p><button type="button" class="sb-button sb-button--secondary sb-button--sm" data-sb-toast-add>Add a toast (queue demo)</button></p>
</div>`;}

function calendarDemo(){return `<div class="demo"><p class="demo__label">Live demo — December 2026 grid, 21 selected, 25 disabled (click a day; full keyboard model in the adapters)</p>
<div class="sb-calendar" data-sb-calendar><div class="sb-calendar__header"><button type="button" class="sb-calendar__nav" aria-label="Previous month">‹</button><p class="sb-calendar__month" aria-live="polite">December 2026</p><button type="button" class="sb-calendar__nav" aria-label="Next month">›</button></div>
<div role="grid" aria-label="Choose a delivery date, December 2026" class="sb-calendar__grid"><div role="row" class="sb-calendar__row"><span role="columnheader" class="sb-calendar__weekday">Mon</span><span role="columnheader" class="sb-calendar__weekday">Tue</span><span role="columnheader" class="sb-calendar__weekday">Wed</span><span role="columnheader" class="sb-calendar__weekday">Thu</span><span role="columnheader" class="sb-calendar__weekday">Fri</span><span role="columnheader" class="sb-calendar__weekday">Sat</span><span role="columnheader" class="sb-calendar__weekday">Sun</span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-11-30" aria-label="Monday, November 30, 2026" aria-pressed="false" data-outside-month="true" tabindex="-1">30</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-01" aria-label="Tuesday, December 1, 2026" aria-pressed="false" tabindex="-1">1</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-02" aria-label="Wednesday, December 2, 2026" aria-pressed="false" tabindex="-1">2</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-03" aria-label="Thursday, December 3, 2026" aria-pressed="false" tabindex="-1">3</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-04" aria-label="Friday, December 4, 2026" aria-pressed="false" tabindex="-1">4</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-05" aria-label="Saturday, December 5, 2026" aria-pressed="false" tabindex="-1">5</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-06" aria-label="Sunday, December 6, 2026" aria-pressed="false" tabindex="-1">6</button></span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-07" aria-label="Monday, December 7, 2026" aria-pressed="false" tabindex="-1">7</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-08" aria-label="Tuesday, December 8, 2026" aria-pressed="false" tabindex="-1">8</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-09" aria-label="Wednesday, December 9, 2026" aria-pressed="false" tabindex="-1">9</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-10" aria-label="Thursday, December 10, 2026" aria-pressed="false" tabindex="-1">10</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-11" aria-label="Friday, December 11, 2026" aria-pressed="false" tabindex="-1">11</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-12" aria-label="Saturday, December 12, 2026" aria-pressed="false" tabindex="-1">12</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-13" aria-label="Sunday, December 13, 2026" aria-pressed="false" tabindex="-1">13</button></span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-14" aria-label="Monday, December 14, 2026" aria-pressed="false" tabindex="-1">14</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-15" aria-label="Tuesday, December 15, 2026" aria-pressed="false" tabindex="-1">15</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-16" aria-label="Wednesday, December 16, 2026" aria-pressed="false" tabindex="-1">16</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-17" aria-label="Thursday, December 17, 2026" aria-pressed="false" tabindex="-1">17</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-18" aria-label="Friday, December 18, 2026" aria-pressed="false" tabindex="-1">18</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-19" aria-label="Saturday, December 19, 2026" aria-pressed="false" tabindex="-1">19</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-20" aria-label="Sunday, December 20, 2026" aria-pressed="false" tabindex="-1">20</button></span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="true" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-21" aria-label="Monday, December 21, 2026" aria-pressed="true" tabindex="0">21</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-22" aria-label="Tuesday, December 22, 2026" aria-pressed="false" tabindex="-1">22</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-23" aria-label="Wednesday, December 23, 2026" aria-pressed="false" tabindex="-1">23</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-24" aria-label="Thursday, December 24, 2026" aria-pressed="false" tabindex="-1">24</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-25" aria-label="Friday, December 25, 2026" aria-pressed="false" disabled tabindex="-1">25</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-26" aria-label="Saturday, December 26, 2026" aria-pressed="false" tabindex="-1">26</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-27" aria-label="Sunday, December 27, 2026" aria-pressed="false" tabindex="-1">27</button></span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-28" aria-label="Monday, December 28, 2026" aria-pressed="false" tabindex="-1">28</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-29" aria-label="Tuesday, December 29, 2026" aria-pressed="false" tabindex="-1">29</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-30" aria-label="Wednesday, December 30, 2026" aria-pressed="false" tabindex="-1">30</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2026-12-31" aria-label="Thursday, December 31, 2026" aria-pressed="false" tabindex="-1">31</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-01" aria-label="Friday, January 1, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">1</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-02" aria-label="Saturday, January 2, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">2</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-03" aria-label="Sunday, January 3, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">3</button></span></div>
<div role="row" class="sb-calendar__row"><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-04" aria-label="Monday, January 4, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">4</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-05" aria-label="Tuesday, January 5, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">5</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-06" aria-label="Wednesday, January 6, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">6</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-07" aria-label="Thursday, January 7, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">7</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-08" aria-label="Friday, January 8, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">8</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-09" aria-label="Saturday, January 9, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">9</button></span><span role="gridcell" aria-selected="false" class="sb-calendar__cell"><button type="button" class="sb-calendar__day" data-sb-calendar-day data-date="2027-01-10" aria-label="Sunday, January 10, 2027" aria-pressed="false" data-outside-month="true" tabindex="-1">10</button></span></div>
</div><p class="sb-calendar__selected" data-sb-calendar-selected aria-live="polite">Selected: Monday, December 21, 2026</p></div></div>`;}
function carouselDemo(){return `<div class="demo"><p class="demo__label">Live demo — one visible slide, previous/next + dot controls</p>
<div role="region" aria-roledescription="carousel" aria-label="Featured projects" data-index="0" class="sb-carousel" data-sb-carousel>
<div class="sb-carousel__viewport">
<div role="group" aria-roledescription="slide" aria-label="Slide 1 of 3: Alpha" class="sb-carousel__slide" data-sb-carousel-slide><p class="sb-carousel__slide-title">Alpha</p><p class="sb-carousel__slide-description">First featured project.</p></div>
<div role="group" aria-roledescription="slide" aria-label="Slide 2 of 3: Beta" hidden class="sb-carousel__slide" data-sb-carousel-slide><p class="sb-carousel__slide-title">Beta</p><p class="sb-carousel__slide-description">Second featured project.</p></div>
<div role="group" aria-roledescription="slide" aria-label="Slide 3 of 3: Gamma" hidden class="sb-carousel__slide" data-sb-carousel-slide><p class="sb-carousel__slide-title">Gamma</p><p class="sb-carousel__slide-description">Third featured project.</p></div>
</div>
<div class="sb-carousel__controls"><button type="button" class="sb-carousel__button" aria-label="Previous slide" data-sb-carousel-prev disabled>‹ Previous</button><button type="button" class="sb-carousel__button" aria-label="Next slide" data-sb-carousel-next>Next ›</button><span class="sb-carousel__dots" role="group" aria-label="Choose slide"><button type="button" class="sb-carousel__dot" data-sb-carousel-dot="0" aria-label="Go to Slide 1 of 3: Alpha" aria-current="true" tabindex="0">1</button><button type="button" class="sb-carousel__dot" data-sb-carousel-dot="1" aria-label="Go to Slide 2 of 3: Beta" tabindex="-1">2</button><button type="button" class="sb-carousel__dot" data-sb-carousel-dot="2" aria-label="Go to Slide 3 of 3: Gamma" tabindex="-1">3</button></span></div>
<p class="sb-carousel__status" aria-live="polite" data-sb-carousel-status>Slide 1 of 3: Alpha</p>
</div></div>`;}
function comboboxDemo(){return `<div class="demo"><p class="demo__label">Live demo — type to filter, click or Enter to choose</p>
<div class="sb-combobox" data-state="closed" data-sb-combobox>
<label class="sb-combobox__label" for="demo-combobox-input">Framework</label>
<p class="sb-combobox__description" id="demo-combobox-description">Filterable single-select for long lists.</p>
<div class="sb-combobox__control"><input id="demo-combobox-input" class="sb-combobox__input" type="text" role="combobox" aria-expanded="false" aria-controls="demo-combobox-listbox" aria-autocomplete="list" aria-describedby="demo-combobox-description" placeholder="Type to search" autocomplete="off" data-sb-combobox-input></div>
<ul id="demo-combobox-listbox" role="listbox" aria-label="Framework" hidden class="sb-combobox__listbox" data-sb-combobox-listbox>
<li role="presentation"><div class="sb-combobox__group-label" aria-hidden="true">Web</div><div id="demo-combobox-option-0" role="option" aria-selected="false" class="sb-combobox__option" data-sb-combobox-option data-label="React"><span>React</span><span class="sb-combobox__option-description">UI library</span></div></li>
<li role="presentation"><div id="demo-combobox-option-1" role="option" aria-selected="false" class="sb-combobox__option" data-sb-combobox-option data-label="Vue"><span>Vue</span><span class="sb-combobox__option-description">Progressive framework</span></div></li>
<li role="presentation"><div class="sb-combobox__group-label" aria-hidden="true">Mobile</div><div id="demo-combobox-option-2" role="option" aria-selected="false" class="sb-combobox__option" data-sb-combobox-option data-label="React Native"><span>React Native</span><span class="sb-combobox__option-description">Native apps</span></div></li>
<li class="sb-combobox__empty" role="presentation" hidden data-sb-combobox-empty>No frameworks match</li>
</ul>
<p class="sb-combobox__status" aria-live="polite" data-sb-combobox-status></p>
</div></div>`;}
function commandDemo(){return `<div class="demo"><p class="demo__label">Live demo — modal palette, grouped commands (Escape closes)</p>
<div data-sb-command>
<button type="button" class="sb-command-trigger" aria-haspopup="dialog" aria-expanded="false" data-sb-command-trigger>Open command palette<span aria-hidden="true"> ⌘K</span></button>
<dialog class="sb-command" aria-labelledby="demo-command-title" data-sb-command-dialog>
<div class="sb-command__body">
<p id="demo-command-title" class="sb-command__title">Command palette</p>
<input class="sb-command__input" type="text" role="combobox" aria-expanded="true" aria-controls="demo-command-listbox" aria-autocomplete="list" aria-label="Type a command or search" placeholder="Type a command or search" autocomplete="off" data-sb-command-input>
<ul id="demo-command-listbox" role="listbox" aria-label="Command palette" class="sb-command__listbox">
<li role="group" aria-label="Actions"><div class="sb-command__group-label" aria-hidden="true">Actions</div><div id="demo-command-item-0" role="option" aria-selected="true" data-highlighted="true" class="sb-command__item" data-sb-command-item data-label="Create project"><span class="sb-command__item-text"><span>Create project</span></span><span class="sb-command__shortcut" aria-hidden="true">⌘N</span></div><div id="demo-command-item-1" role="option" aria-selected="false" class="sb-command__item" data-sb-command-item data-label="Open project"><span class="sb-command__item-text"><span>Open project</span></span></div></li>
<li role="group" aria-label="View"><div class="sb-command__group-label" aria-hidden="true">View</div><div id="demo-command-item-2" role="option" aria-selected="false" class="sb-command__item" data-sb-command-item data-label="Toggle theme"><span class="sb-command__item-text"><span>Toggle theme</span><span class="sb-command__item-description">Light or dark</span></span></div></li>
<li class="sb-command__empty" role="presentation" hidden data-sb-command-empty>No commands match</li>
</ul>
<p class="sb-command__status" aria-live="polite" data-sb-command-status></p>
<button type="button" class="sb-command__close" data-sb-command-close>Close</button>
</div>
</dialog>
<p data-sb-command-result aria-live="polite"></p>
</div></div>`;}
function resizableDemo(){return `<div class="demo"><p class="demo__label">Live demo — drag the handle, or focus it and use arrow keys</p>
<div role="group" aria-label="Editor layout" data-direction="horizontal" class="sb-resizable sb-resizable--horizontal" data-sb-resizable>
<section aria-label="Sidebar" class="sb-resizable__panel" style="flex-basis:30%;flex-grow:0;flex-shrink:1" data-sb-resizable-panel><p class="sb-resizable__panel-title">Sidebar</p><p class="sb-resizable__panel-description">Navigation and filters.</p></section>
<div role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize Sidebar" aria-valuenow="30" aria-valuemin="15" aria-valuemax="60" aria-valuetext="Sidebar size 30 percent" class="sb-resizable__handle" data-sb-resizable-handle></div>
<section aria-label="Editor" class="sb-resizable__panel" style="flex-basis:70%;flex-grow:0;flex-shrink:1" data-sb-resizable-panel><p class="sb-resizable__panel-title">Editor</p><p class="sb-resizable__panel-description">Main content area.</p></section>
</div></div>`;}

function chartDemo(){return `<div class="demo"><p class="demo__label">Live demo — bars are decoration, the table carries every value</p>
<figure class="sb-chart sb-chart--bar" aria-labelledby="demo-chart-title">
<figcaption id="demo-chart-title" class="sb-chart__title">Signups by week</figcaption>
<p class="sb-chart__summary">3 data points. Highest: Week 2: 67 signups. Lowest: Week 1: 42 signups.</p>
<div class="sb-chart__visual" aria-hidden="true">
<div class="sb-chart__bar-row"><span class="sb-chart__bar-label">Week 1</span><span class="sb-chart__bar-track"><span class="sb-chart__bar" style="width:63%"></span></span><span class="sb-chart__bar-value">42 signups</span></div>
<div class="sb-chart__bar-row"><span class="sb-chart__bar-label">Week 2</span><span class="sb-chart__bar-track"><span class="sb-chart__bar" style="width:100%"></span></span><span class="sb-chart__bar-value">67 signups</span></div>
<div class="sb-chart__bar-row"><span class="sb-chart__bar-label">Week 3</span><span class="sb-chart__bar-track"><span class="sb-chart__bar" style="width:87%"></span></span><span class="sb-chart__bar-value">58 signups</span></div>
</div>
<div class="sb-chart__table-wrap"><table class="sb-chart__table"><caption>Signups by week data (signups)</caption>
<thead><tr><th scope="col">Label</th><th scope="col">Value (signups)</th></tr></thead>
<tbody><tr><th scope="row">Week 1</th><td>42</td></tr><tr><th scope="row">Week 2</th><td>67</td></tr><tr><th scope="row">Week 3</th><td>58</td></tr></tbody></table></div>
</figure></div>`;}
function codeBlockDemo(){return `<div class="demo"><p class="demo__label">Live demo — copy button announces Copied/failed</p>
<figure class="sb-code-block" data-sb-code-block>
<div class="sb-code-block__header"><span class="sb-code-block__title">install.ts</span><span class="sb-code-block__language">TypeScript</span>
<button type="button" class="sb-code-block__copy" aria-label="Copy code: install.ts" data-sb-code-copy>Copy</button></div>
<pre class="sb-code-block__pre" tabindex="0" aria-label="install.ts"><code class="sb-code-block__code language-ts" data-sb-code>import { Button } from "@steadyblocks/react";
import "@steadyblocks/tokens/button.css";</code></pre>
<p class="sb-code-block__status" aria-live="polite" data-sb-code-status hidden></p>
</figure></div>`;}
function dataTableDemo(){return `<div class="demo"><p class="demo__label">Live demo — sort headers, select rows, filter (aria-sort on the sorted header)</p>
<div class="sb-data-table" data-sb-data-table>
<div class="sb-data-table__toolbar">
<label class="sb-data-table__filter-label" for="demo-data-table-filter">Filter rows
<input id="demo-data-table-filter" class="sb-data-table__filter" type="search" data-sb-data-table-filter></label>
<p class="sb-data-table__status" aria-live="polite" data-sb-data-table-status>3 of 3 rows</p>
</div>
<div class="sb-data-table__wrap"><table class="sb-data-table__table">
<caption class="sb-data-table__caption">Projects</caption>
<thead><tr>
<th scope="col" class="sb-data-table__head"><input type="checkbox" class="sb-data-table__checkbox" aria-label="Select all rows on this page" data-sb-data-table-all></th>
<th scope="col" class="sb-data-table__head" aria-sort="ascending" data-sb-data-table-th="name"><button type="button" class="sb-data-table__sort" aria-label="Sort by Name" data-sb-data-table-sort="name">Name<span aria-hidden="true" data-sb-data-table-arrow> ↑</span></button></th>
<th scope="col" class="sb-data-table__head" data-align="end" data-sb-data-table-th="stars"><button type="button" class="sb-data-table__sort" aria-label="Sort by Stars" data-sb-data-table-sort="stars">Stars<span aria-hidden="true" data-sb-data-table-arrow> ↕</span></button></th>
<th scope="col" class="sb-data-table__head">Status</th>
</tr></thead>
<tbody data-sb-data-table-body>
<tr class="sb-data-table__row" data-name="Alpha" data-stars="42"><td class="sb-data-table__cell"><input type="checkbox" class="sb-data-table__checkbox" aria-label="Select row Alpha" data-sb-data-table-row><span class="sb-data-table__selected-cue" data-sb-data-table-cue hidden> Selected</span></td><td class="sb-data-table__cell">Alpha</td><td class="sb-data-table__cell" data-align="end">42</td><td class="sb-data-table__cell">Active</td></tr>
<tr class="sb-data-table__row" data-name="Beta" data-stars="67"><td class="sb-data-table__cell"><input type="checkbox" class="sb-data-table__checkbox" aria-label="Select row Beta" data-sb-data-table-row><span class="sb-data-table__selected-cue" data-sb-data-table-cue hidden> Selected</span></td><td class="sb-data-table__cell">Beta</td><td class="sb-data-table__cell" data-align="end">67</td><td class="sb-data-table__cell">Active</td></tr>
<tr class="sb-data-table__row" data-name="Gamma" data-stars="12"><td class="sb-data-table__cell"><input type="checkbox" class="sb-data-table__checkbox" aria-label="Select row Gamma" data-sb-data-table-row><span class="sb-data-table__selected-cue" data-sb-data-table-cue hidden> Selected</span></td><td class="sb-data-table__cell">Gamma</td><td class="sb-data-table__cell" data-align="end">12</td><td class="sb-data-table__cell">Paused</td></tr>
<tr data-sb-data-table-empty hidden><td class="sb-data-table__empty" colspan="4">No rows match.</td></tr>
</tbody></table></div>
</div></div>`;}
function datePickerDemo(){return `<div class="demo"><p class="demo__label">Live demo — native date input first, Calendar toggle as enhancement</p>
<div class="sb-date-picker" data-sb-date-picker>
<label class="sb-date-picker__label" for="demo-date-picker-input">Delivery date<span aria-hidden="true"> *</span></label>
<p class="sb-date-picker__description" id="demo-date-picker-description">Native input first; Calendar button opens the grid.</p>
<div class="sb-date-picker__control">
<input id="demo-date-picker-input" class="sb-date-picker__input" type="date" value="2026-12-21" min="2026-12-01" max="2027-01-31" required aria-describedby="demo-date-picker-description" aria-required="true" data-sb-date-picker-input>
<button type="button" class="sb-date-picker__toggle" aria-haspopup="dialog" aria-expanded="false" aria-controls="demo-date-picker-panel" aria-label="Open calendar for Delivery date" data-sb-date-picker-toggle>Calendar</button>
</div>
<div id="demo-date-picker-panel" role="dialog" aria-label="Delivery date calendar" hidden class="sb-date-picker__panel" data-sb-date-picker-panel>
<p class="sb-date-picker__value">December 2026 — pick a day (full grid keyboard model in the adapters):</p>
<div class="sb-date-picker__control">
<button type="button" class="sb-date-picker__toggle" data-sb-date-picker-day="2026-12-21" aria-pressed="true">21</button>
<button type="button" class="sb-date-picker__toggle" data-sb-date-picker-day="2026-12-22" aria-pressed="false">22</button>
<button type="button" class="sb-date-picker__toggle" data-sb-date-picker-day="2026-12-23" aria-pressed="false">23</button>
<button type="button" class="sb-date-picker__toggle" disabled aria-label="Friday, December 25, 2026, unavailable">25</button>
</div></div>
<p class="sb-date-picker__value" aria-live="polite" data-sb-date-picker-value>Monday, December 21, 2026</p>
</div></div>`;}
function questionnaireDemo(){return `<div class="demo"><p class="demo__label">Live demo — required first question blocks Next, progress in text</p>
<form class="sb-questionnaire" aria-labelledby="demo-questionnaire-title" data-sb-questionnaire novalidate>
<h2 id="demo-questionnaire-title" class="sb-questionnaire__title">Onboarding questions</h2>
<p class="sb-questionnaire__progress-text" aria-live="polite" data-sb-questionnaire-progress>Question 1 of 2 · 0 of 2 answered</p>
<div class="sb-questionnaire__progress" role="progressbar" aria-label="Onboarding questions progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0 of 2 answered" data-sb-questionnaire-bar><span class="sb-questionnaire__progress-bar" style="width:0%" data-sb-questionnaire-fill></span></div>
<fieldset class="sb-questionnaire__fieldset" data-sb-questionnaire-step="0">
<legend class="sb-questionnaire__legend">Your role?<span aria-hidden="true"> *</span></legend>
<div class="sb-questionnaire__options">
<label class="sb-questionnaire__option"><input type="radio" name="demo-role" value="dev" data-sb-questionnaire-answer><span class="sb-questionnaire__option-text"><span>Developer</span></span></label>
<label class="sb-questionnaire__option"><input type="radio" name="demo-role" value="pm" data-sb-questionnaire-answer><span class="sb-questionnaire__option-text"><span>Product manager</span></span></label>
</div></fieldset>
<fieldset class="sb-questionnaire__fieldset" data-sb-questionnaire-step="1" hidden>
<legend class="sb-questionnaire__legend">Anything else?</legend>
<textarea class="sb-questionnaire__text" aria-label="Anything else?" rows="3" placeholder="Optional" data-sb-questionnaire-answer></textarea>
</fieldset>
<p class="sb-questionnaire__error" role="alert" data-sb-questionnaire-error hidden></p>
<div class="sb-questionnaire__nav">
<button type="button" class="sb-questionnaire__button" data-sb-questionnaire-back disabled>Back</button>
<button type="submit" class="sb-questionnaire__button sb-questionnaire__button--primary" data-sb-questionnaire-next>Next</button>
</div>
<p aria-live="polite" data-sb-questionnaire-result></p>
</form></div>`;}
function sidebarDemo(){return `<div class="demo"><p class="demo__label">Live demo — collapse toggle keeps full accessible names, current is text</p>
<nav class="sb-sidebar" aria-label="Primary" data-sb-sidebar>
<div class="sb-sidebar__header"><p class="sb-sidebar__title">Steadyblocks</p>
<button type="button" class="sb-sidebar__toggle" aria-expanded="true" aria-label="Collapse Primary" data-sb-sidebar-toggle><span aria-hidden="true" data-sb-sidebar-glyph>«</span></button></div>
<div class="sb-sidebar__group"><p class="sb-sidebar__group-label">Main</p>
<ul class="sb-sidebar__list">
<li><a class="sb-sidebar__item" href="#home" aria-current="page" data-sb-sidebar-item data-label="Home"><span class="sb-sidebar__item-initial" aria-hidden="true">H</span><span class="sb-sidebar__item-label">Home</span><span class="sb-sidebar__current-cue">Current</span></a></li>
<li><a class="sb-sidebar__item" href="#inbox" data-sb-sidebar-item data-label="Inbox, 3"><span class="sb-sidebar__item-initial" aria-hidden="true">I</span><span class="sb-sidebar__item-label">Inbox</span><span class="sb-sidebar__badge">3</span></a></li>
<li><button type="button" class="sb-sidebar__item" disabled data-sb-sidebar-item data-label="Reports"><span class="sb-sidebar__item-initial" aria-hidden="true">R</span><span class="sb-sidebar__item-label">Reports</span></button></li>
</ul></div>
<div class="sb-sidebar__group"><p class="sb-sidebar__group-label">Account</p>
<ul class="sb-sidebar__list">
<li><button type="button" class="sb-sidebar__item" data-sb-sidebar-item data-label="Settings"><span class="sb-sidebar__item-initial" aria-hidden="true">S</span><span class="sb-sidebar__item-label">Settings</span></button></li>
</ul></div>
<div class="sb-sidebar__footer">Signed in as Alex</div>
</nav></div>`;}


function iconDemo(){
  const cells = ICON_CATALOGUE.map(({ name, segments }) =>
    `<figure class="icon-cell" data-icon-name="${esc(name)}" style="margin:0;display:grid;grid-template-rows:32px 30px;gap:6px;justify-items:center;align-items:center;align-content:center;height:84px;box-sizing:border-box;padding:8px;text-align:center">`
    + `<svg class="sb-icon sb-icon--lg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`
    + segments.map(([x1,y1,x2,y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`).join("")
    + `</svg><figcaption style="font-size:12px;height:30px;line-height:1.25;text-align:center;overflow-wrap:anywhere;display:flex;align-items:flex-start;justify-content:center">${esc(name)}</figcaption></figure>`).join("\n");
  return `<div class="demo"><p class="demo__label">Live demo — searchable catalogue of all 200 icons</p>
<label>Search icons <input type="search" data-icon-search placeholder="Try arrow, chart, user"></label>
<p data-icon-count>${ICON_CATALOGUE.length} of 200 icons. Import one as its own component (HomeIcon) so the rest tree-shake away.</p>
<div style="display:grid;gap:4px;grid-template-columns:repeat(auto-fill,minmax(80px,1fr))">${cells}</div></div>`;
}

const DEMOS = { icon: iconDemo, chart: chartDemo, "code-block": codeBlockDemo, "data-table": dataTableDemo, "date-picker": datePickerDemo, questionnaire: questionnaireDemo, sidebar: sidebarDemo, calendar: calendarDemo, carousel: carouselDemo, combobox: comboboxDemo, command: commandDemo, resizable: resizableDemo, empty: emptyDemo, item: itemDemo, marker: markerDemo, direction: directionDemo, toast: toastDemo, attachment: attachmentDemo, bubble: bubbleDemo, message: messageDemo, "message-scroller": messageScrollerDemo, trace: traceDemo, "alert-dialog": alertDialogDemo, "context-menu": contextMenuDemo, menubar: menubarDemo, "navigation-menu": navigationMenuDemo, "toggle-group": toggleGroupDemo, "dropdown-menu": dropdownMenuDemo, select: selectDemo, table: tableDemo, pagination: paginationDemo, "scroll-area": scrollAreaDemo, field: fieldDemo, "input-group": inputGroupDemo, "input-otp": inputOtpDemo, "native-select": nativeSelectDemo, slider: sliderDemo, popover: popoverDemo, tooltip: tooltipDemo, "hover-card": hoverCardDemo, sheet: sheetDemo, drawer: drawerDemo, "aspect-ratio": aspectRatioDemo, breadcrumb: breadcrumbDemo, "button-group": buttonGroupDemo, kbd: kbdDemo, typography: typographyDemo, alert: alertDemo, accordion: accordionDemo, collapsible: collapsibleDemo, tabs: tabsDemo, toggle: toggleDemo, button: buttonDemo, input: inputDemo, dialog: dialogDemo, card: cardDemo, badge: badgeDemo, avatar: avatarDemo, separator: separatorDemo, skeleton: skeletonDemo, spinner: spinnerDemo, progress: progressDemo, label: labelDemo, textarea: textareaDemo, checkbox: checkboxDemo, switch: switchDemo, "radio-group": radioGroupDemo };

// --- Pages -------------------------------------------------------------------

function homePage(registry, prefix) {
  const palettes = registry.themes.curatedPalettes;
  return `
<p class="eyebrow">[ registry · 67 of 67 ]</p>
<h1>Agent-ready UI components you actually own</h1>
<p class="lede">Framework-agnostic components with comfort-first tokens and accessibility built into the contract — installed correctly by you or by your AI coding agent, the same way every time.</p>
<div class="notice"><p><strong>0.1.0 is published on npm.</strong> Install commands on this site install the real packages. Sixty-six components are implemented for React, Vue and React Native.</p></div>
<div class="hero-actions">
<a class="sb-button sb-button--primary sb-button--md" href="${prefix}getting-started/">Get started</a>
<a class="sb-button sb-button--secondary sb-button--md" href="${prefix}components/">Browse components</a>
</div>
<h2>Why Steadyblocks</h2>
<div class="demo__grid">
<article class="sb-card sb-card--elevated"><div class="sb-card__header"><h3 class="sb-card__title">Agent-ready</h3></div>
<div class="sb-card__content">A registry, <a href="${prefix}llms.txt">llms.txt</a>, a CLI and an MCP server all describe the same contracts, so a coding agent detects your framework first and emits the exact import, CSS and setup steps — no guessed subpaths, no copied source in <code>components/ui/</code>.</div></article>
<article class="sb-card sb-card--elevated"><div class="sb-card__header"><h3 class="sb-card__title">Comfort tokens</h3></div>
<div class="sb-card__content">${palettes.length} curated palettes × light/dark semantic tokens, plus density/motion/text-size comfort axes (<code>--sb-surface</code>, <code>--sb-text</code>, <code>--sb-accent</code>, <code>--sb-focus</code>…), comfort-tuned with softened surfaces and test-enforced WCAG AA contrast. Switch the palette at the top of this page — every demo re-themes live.</div></article>
<article class="sb-card sb-card--elevated"><div class="sb-card__header"><h3 class="sb-card__title">Own your code</h3></div>
<div class="sb-card__content">Components install as plain packages from the package root; tokens are plain CSS variables on web and plain JS values on React Native. The CLI prints steps and never installs packages or edits your source behind your back — your app, your choices, no lock-in.</div></article>
</div>
<h2>Try it</h2>
${buttonDemo()}
${code(`import { Button } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";

<html data-sb-palette="harbour" data-sb-mode="dark">`)}
<h2>Availability</h2>
${availabilityTable(registry, prefix)}
<p>All sixty-six components are in React, Vue and React Native. Svelte, Angular and Solid are detected by the CLI/MCP but have no adapter yet, and the tooling says so instead of inventing an import.</p>`;
}

function gettingStartedPage(registry, prefix) {
  return `
<p class="eyebrow">Getting started</p>
<h1>Install Steadyblocks</h1>
<p class="lede">Detect your framework, record your theme, add components. The CLI prints the exact steps; you (or your agent) run them.</p>
<div class="notice"><p>Run the CLI without installing: <code>npx @steadyblocks/cli@0.1.0</code>. Inside the repo, use the built bin instead: <code>node packages/cli/dist/index.js</code> after <code>pnpm build</code>.</p></div>
<h2>1. Initialise</h2>
${code(`$ steadyblocks init --palette harbour --mode dark
Steadyblocks init — framework: react (detected from react, next)
Wrote steadyblocks.json: {"framework":"react","palette":"harbour","mode":"dark","components":[]}`)}
<p><code>init</code> reads your <code>package.json</code> and detects the framework (<code>react-native</code>/<code>expo</code> wins over <code>react</code>; <code>next</code> maps to React, <code>nuxt</code> to Vue), writes <code>steadyblocks.json</code>, and prints install, import and theme steps. Defaults: palette <code>level</code>; mode <code>light</code> on web, <code>system</code> on React Native. It refuses to overwrite an existing config unless you pass <code>--force</code>.</p>
<h2>2. Add components</h2>
${code(`$ steadyblocks add button input
Button (react)
  Install:  pnpm add @steadyblocks/react @steadyblocks/tokens
  Import:   import { Button } from "@steadyblocks/react";
  CSS:      import "@steadyblocks/tokens/tokens.css";
  CSS:      import "@steadyblocks/tokens/button.css";
Recorded in steadyblocks.json: button, input`)}
<p><code>add</code> validates every name against the registry before writing anything, prints the exact install command, package-root import and CSS imports (or the React Native provider setup), then records the components in <code>steadyblocks.json</code>. Unavailable combinations fail clearly and write nothing — for example adding in a Svelte project, whose adapter is detected but not implemented yet.</p>
<p><strong>The CLI prints steps; it never installs packages or edits your source.</strong> That is deliberate: the same plan logic powers the MCP <code>install_component</code> tool, so humans and agents get identical instructions.</p>
<h2>3. List what's available</h2>
${code(`$ steadyblocks list
Steadyblocks components (registry v${registry.version}):
  button   react yes  vue yes  react-native yes
  input    react yes  vue yes  react-native yes
  dialog   react yes  vue yes  react-native yes
  card     react yes  vue yes  react-native yes
  badge    react yes  vue yes  react-native yes
  avatar   react yes  vue yes  react-native yes
  separator react yes  vue yes  react-native yes
  skeleton react yes  vue yes  react-native yes
  spinner  react yes  vue yes  react-native yes
  progress react yes  vue yes  react-native yes
  label    react yes  vue yes  react-native yes
  textarea react yes  vue yes  react-native yes
  checkbox react yes  vue yes  react-native yes
  switch   react yes  vue yes  react-native yes
  radio-group react yes  vue yes  react-native yes\n  alert    react yes  vue yes  react-native yes\n  accordion react yes  vue yes  react-native yes\n  collapsible react yes  vue yes  react-native yes\n  tabs     react yes  vue yes  react-native yes\n  toggle   react yes  vue yes  react-native yes\n  aspect-ratio react yes  vue yes  react-native yes\n  breadcrumb react yes  vue yes  react-native yes\n  button-group react yes  vue yes  react-native yes\n  kbd      react yes  vue yes  react-native yes\n  typography react yes  vue yes  react-native yes\n  popover  react yes  vue yes  react-native yes\n  tooltip  react yes  vue yes  react-native yes\n  hover-card react yes  vue yes  react-native yes\n  sheet    react yes  vue yes  react-native yes\n  drawer   react yes  vue yes  react-native yes\n  field    react yes  vue yes  react-native yes\n  input-group react yes  vue yes  react-native yes\n  input-otp react yes  vue yes  react-native yes\n  native-select react yes  vue yes  react-native yes\n  slider   react yes  vue yes  react-native yes\n  dropdown-menu react yes  vue yes  react-native yes\n  select   react yes  vue yes  react-native yes\n  table    react yes  vue yes  react-native yes\n  pagination react yes  vue yes  react-native yes\n  scroll-area react yes  vue yes  react-native yes\n  alert-dialog react yes  vue yes  react-native yes\n  context-menu react yes  vue yes  react-native yes\n  menubar  react yes  vue yes  react-native yes\n  navigation-menu react yes  vue yes  react-native yes\n  toggle-group react yes  vue yes  react-native yes\n  attachment react yes  vue yes  react-native yes\n  bubble   react yes  vue yes  react-native yes\n  message  react yes  vue yes  react-native yes\n  message-scroller react yes  vue yes  react-native yes\n  trace    react yes  vue yes  react-native yes\n  empty    react yes  vue yes  react-native yes\n  item     react yes  vue yes  react-native yes\n  marker   react yes  vue yes  react-native yes\n  direction react yes  vue yes  react-native yes\n  toast    react yes  vue yes  react-native yes`)}
<p><code>steadyblocks list --json</code> prints the same data machine-readably, for agents and scripts.</p>
<h2>Or install manually</h2>
<h3>React</h3>
${code(`pnpm add @steadyblocks/react @steadyblocks/tokens

import { Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle, AspectRatio, Breadcrumb, ButtonGroup, Kbd, Typography, Popover, Tooltip, HoverCard, Sheet, Drawer, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Select, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/react";
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css"; // one CSS file per component you use

<html data-sb-palette="level" data-sb-mode="light">`)}
<h3>Vue</h3>
${code(`pnpm add @steadyblocks/vue @steadyblocks/tokens

import { Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle, AspectRatio, Breadcrumb, ButtonGroup, Kbd, Typography, Popover, Tooltip, HoverCard, Sheet, Drawer, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Select, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/vue";
// same token + component CSS imports as React`)}
<h3>React Native</h3>
${code(`pnpm add @steadyblocks/react-native

import { SteadyblocksProvider, Button, Input, Dialog, Card, Badge, Avatar, Separator, Skeleton, Spinner, Progress, Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem, Alert, Accordion, Collapsible, Tabs, Toggle, AspectRatio, Breadcrumb, ButtonGroup, Kbd, Typography, Popover, Tooltip, HoverCard, Sheet, Drawer, Field, InputGroup, InputOTP, NativeSelect, Slider, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Select, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, ScrollArea, AlertDialog, AlertDialogTrigger, AlertDialogContent, ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, ToggleGroup, ToggleGroupItem, Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace, Empty, Item, ItemGroup, Marker, DirectionProvider, ToastProvider, useToast } from "@steadyblocks/react-native";

<SteadyblocksProvider palette="level" mode="system">
  {/* your app — no CSS imports; mode="system" follows OS Appearance */}
</SteadyblocksProvider>`)}
<p>Always import from the package root. Per-component subpaths are optional tree-shaking only, and component source is never copied into your project.</p>
<h2>Give your coding agent the MCP server</h2>
${code(`{
  "mcpServers": {
    "steadyblocks": {
      "command": "npx",
      "args": ["-y", "@steadyblocks/mcp"]
    }
  }
}`)}
<p>Working in the repo? Point your MCP client at the built server instead: <code>"command": "node", "args": ["/path/to/steadyblocks/packages/mcp/dist/index.js"]</code>. See <a href="${prefix}agents/">Agents &amp; MCP</a> for the tool list.</p>
<h2>Not implemented yet</h2>
<p><code>steadyblocks migrate</code> is <strong>not implemented</strong> — there is no migration engine in this release, and the command exits with a clear message pointing at the MCP <code>migration_plan</code> tool, which likewise returns an honest not-yet result. Adoption today is manual: tokens first, then primitives.</p>`;
}

function themingPage(registry) {
  const tiles = registry.themes.curatedPalettes
    .map((palette) =>
      registry.themes.modes
        .map(
          (mode) => `<div class="palette-tile" data-sb-palette="${esc(palette)}" data-sb-mode="${esc(mode)}">
<h3>${esc(titleCase(palette))} · ${esc(mode)}</h3>
<div class="swatches" aria-hidden="true"><span class="swatch swatch--surface"></span><span class="swatch swatch--raised"></span><span class="swatch swatch--accent"></span><span class="swatch swatch--text"></span></div>
<p>Surface, raised, accent and text tokens for <code>${esc(palette)}</code> / <code>${esc(mode)}</code>.</p>
<button type="button" class="sb-button sb-button--primary sb-button--sm">Primary</button>
<button type="button" class="sb-button sb-button--secondary sb-button--sm">Secondary</button>
</div>`,
        )
        .join(""),
    )
    .join("");
  return `
<p class="eyebrow">Theming</p>
<h1>${registry.themes.curatedPalettes.length} curated palettes × light/dark</h1>
<p class="lede">Comfort-first semantic tokens: softened surfaces (no pure black), softened text, and WCAG AA contrast enforced by tests for every palette and mode.</p>
<h2>Set palette and mode</h2>
${code(`import "@steadyblocks/tokens/tokens.css";

<html data-sb-palette="harbour" data-sb-mode="dark">`)}
<p>Set <code>data-sb-palette</code> and <code>data-sb-mode</code> on <code>&lt;html&gt;</code> or any subtree root — a subtree can carry its own theme, as the tiles below do. The default is <code>${esc(registry.themes.default)}</code>. Use the switcher at the top of this page to re-theme the whole site, demos included.</p>
<h2>Semantic tokens</h2>
<p>Style only through semantic tokens, never hard-coded colours:</p>
<ul class="token-list">
<li><code>--sb-surface</code> — page background</li>
<li><code>--sb-surface-raised</code> — cards, dialogs, inputs</li>
<li><code>--sb-text</code> — primary text</li>
<li><code>--sb-muted</code> — secondary text</li>
<li><code>--sb-surface-sunken</code> — wells, tracks, code blocks</li>
<li><code>--sb-border</code> — decorative hairlines (never a control boundary)</li>
<li><code>--sb-border-strong</code> — control boundaries, ≥3:1</li>
<li><code>--sb-accent</code> / <code>--sb-accent-hover</code> — primary actions and links</li>
<li><code>--sb-on-accent</code> — text on accent</li>
<li><code>--sb-focus</code> — focus ring</li>
<li><code>--sb-danger</code> / <code>--sb-on-danger</code>, <code>--sb-success</code> / <code>--sb-on-success</code>, <code>--sb-warning</code> / <code>--sb-on-warning</code>, <code>--sb-info</code> / <code>--sb-on-info</code> — status colours, part of the same contract on web and native</li>
<li><code>--sb-space-*</code>, <code>--sb-radius-{small,control,surface,full}</code>, <code>--sb-text-*</code>, <code>--sb-motion-{fast,base,slow}</code>, <code>--sb-elevation-{overlay,modal}</code> — scales, mirroring the JS exports; component CSS consumes them (CI gate, no hard-coded radius/height/duration)</li>
</ul>
<h2>Comfort axes</h2>
<p>Density, motion and text size are independent of palette. Set them on the same root element; defaults are comfortable / full / standard. Compact density is for dense desktop surfaces — keep touch targets at comfortable (44px) or spacious. <code>prefers-reduced-motion</code> zeroes the motion variables.</p>
${code(`<html data-sb-palette="level" data-sb-mode="light"
      data-sb-density="spacious" data-sb-motion="reduced" data-sb-text-size="large">`)}
<ul class="token-list">
<li><code>data-sb-density</code> — compact / comfortable / spacious → <code>--sb-control-height</code> 36/44/52px, <code>--sb-control-padding-inline</code>, <code>--sb-gap</code></li>
<li><code>data-sb-motion</code> — full / reduced / none → <code>--sb-motion-fast/base/slow</code> 120/200/320, 0/80/120, 0/0/0ms</li>
<li><code>data-sb-text-size</code> — standard / large / larger → <code>--sb-font-scale</code> 1/1.125/1.25, <code>--sb-base-font-size</code></li>
</ul>
<p>Every curated palette/mode pair passes WCAG AA (≥4.5:1) for text, muted, accent and on-accent combinations, with focus/border-strong ≥3:1 — generated receipts in docs/contrast-receipts.md, enforced by the token package tests and the pre-publish audit, not by eye. On React Native the same tokens are plain JS values via <code>getTokens(palette, mode)</code> and <code>getComfortTokens()</code>; see the <a href="../react-native/">React Native page</a>.</p>
<h2>Curated palettes</h2>
<p>${pills(registry.themes.curatedPalettes)}</p>
<p>Deprecated, still resolving everywhere but not for new work: ${registry.themes.deprecatedPalettes.map((x) => `<code>${esc(x)}</code>`).join(", ")}.</p>
<div class="palette-grid">${tiles}</div>`;
}

function componentsIndexPage(registry, prefix) {
  const cards = registry.components
    .map(
      (c) => `<article class="sb-card sb-card--outlined">
<div class="sb-card__header"><h2 class="sb-card__title"><a class="sb-card__link" href="${prefix}components/${esc(c.name)}/">${esc(titleCase(c.name))}</a></h2>
<p class="sb-card__description">${esc(DETAILS[c.name].summary)}</p></div>
<div class="sb-card__content">${availability(c)}</div></article>`,
    )
    .join("");
  return `
<p class="eyebrow">Components</p>
<h1>Components</h1>
<p class="lede">Sixty-six primitives, one neutral spec each — states, ARIA, keyboard behaviour and agent rules — with thin adapters per framework.</p>
${availabilityTable(registry, prefix)}
<div class="demo__grid">${cards}</div>
<p>Import every component from its framework package root (<code>@steadyblocks/react</code>, <code>@steadyblocks/vue</code>, <code>@steadyblocks/react-native</code>). All sixty-six are in React, Vue and React Native.</p>`;
}

function componentPage(component, prefix) {
  const d = DETAILS[component.name];
  const meta = [
    component.variants ? `<p><strong>Variants:</strong> ${pills(component.variants)}</p>` : "",
    component.sizes ? `<p><strong>Sizes:</strong> ${pills(component.sizes)}</p>` : "",
    `<p><strong>States:</strong> ${pills(component.states)}</p>`,
    `<p><strong>Availability:</strong> ${availability(component)}</p>`,
    `<p><strong>Styles:</strong> ${component.styles.map((s) => `<code>${esc(s)}</code>`).join(" ")}</p>`,
  ].join("\n");
  return `
<p class="eyebrow"><a href="${prefix}components/">Components</a></p>
<h1>${esc(titleCase(component.name))}</h1>
<p class="lede">${esc(d.summary)}</p>
${meta}
${DEMOS[component.name](prefix)}
<h2>React</h2>
${code(d.react)}
<h2>Vue</h2>
${code(d.vue)}
<h2>React Native</h2>
${d.rn ? code(d.rn) : ""}
<p>${esc(d.rnNote)}</p>
<h2>Accessibility contract</h2>
${list(d.a11y)}
<h2>Rules for agents</h2>
${list(d.agentRules)}
<p>Detect the framework first (MCP <code>detect_framework</code> or <code>steadyblocks init</code>), import from the package root, use semantic tokens, and keep the ARIA, keyboard and focus contracts above.</p>`;
}

function reactNativePage(registry, prefix) {
  const rn = registry.components.filter((c) => c.implementations["react-native"]);
  const missing = registry.components.filter((c) => !c.implementations["react-native"]);
  return `
<p class="eyebrow">React Native</p>
<h1>Steadyblocks on React Native</h1>
<p class="lede">The same core specs and ${registry.themes.curatedPalettes.length} curated comfort palettes, mapped to native primitives. No DOM, no CSS: tokens are plain JS values and accessibility uses React Native props instead of ARIA.</p>
${code(`import { SteadyblocksProvider, Button, Input, Dialog, Card, CardHeader, CardTitle, CardContent, CardFooter } from "@steadyblocks/react-native";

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
}`)}
<h2>Theming</h2>
<ul>
<li><code>SteadyblocksProvider</code> takes <code>palette</code> (${registry.themes.curatedPalettes.length} curated palettes, default <code>level</code>; deprecated palettes still accepted) and <code>mode</code>: <code>"system"</code> (default, follows OS Appearance), <code>"light"</code> or <code>"dark"</code>.</li>
<li>Components also work without a provider: Level following the OS colour scheme.</li>
<li><code>SteadyblocksProvider</code> also takes <code>comfort={{ density, motion, textSize }}</code>, the native equivalent of the web comfort-axis attributes.</li>
<li><code>useSteadyblocksTheme()</code> returns <code>{ palette, mode, tokens, comfort }</code>. Tokens are JS values from <code>@steadyblocks/tokens</code> (<code>getNativeTokens(palette, mode)</code>, plus <code>spacing</code>, <code>radius</code>, <code>fontSize</code>) — never hard-code colours, and never import CSS.</li>
</ul>
<h2>Components in this adapter</h2>
<ul>
${rn.map((c) => `<li><a href="${prefix}components/${esc(c.name)}/">${esc(titleCase(c.name))}</a> — ${esc(DETAILS[c.name].rnNote)}</li>`).join("\n")}
</ul>
${missing.map((c) => `<div class="notice"><p><strong>${esc(titleCase(c.name))} is not in the React Native adapter yet.</strong> ${esc(DETAILS[c.name].rnNote)}</p></div>`).join("")}
<h2>Accessibility on native</h2>
<p>Button is a <code>Pressable</code> with <code>accessibilityRole="button"</code> and a ≥44dp touch target; Input pairs a visible label with <code>accessibilityHint</code> for description/error; CardTitle is <code>accessibilityRole="header"</code> and the card is never a press target. Loading and disabled states are exposed through <code>accessibilityState</code>, not just visuals.</p>`;
}

function accessibilityPage(registry, prefix) {
  const sections = registry.components
    .map(
      (c) => `<h3><a href="${prefix}components/${esc(c.name)}/">${esc(titleCase(c.name))}</a></h3>${list(DETAILS[c.name].a11y)}`,
    )
    .join("\n");
  return `
<p class="eyebrow">Accessibility</p>
<h1>Accessible by contract</h1>
<p class="lede">Accessibility is part of each component's neutral spec — states, ARIA, keyboard behaviour and agent rules — so every adapter inherits the same contract, and agents are told not to break it.</p>
<h2>Principles</h2>
<ul>
<li><strong>Native elements first.</strong> Button is a real <code>&lt;button&gt;</code>, Input a real <code>&lt;input&gt;</code> with a visible label, Dialog the native <code>&lt;dialog&gt;</code> with <code>showModal</code>. Keyboard behaviour comes from the platform, not from reimplementation.</li>
<li><strong>Visible focus, always.</strong> A 2px <code>--sb-focus</code> outline with 2px offset on <code>:focus-visible</code>; forced-colours mode switches to <code>Highlight</code>. Outlines are never removed — the MCP accessibility check flags it.</li>
<li><strong>Contrast is test-enforced.</strong> Every palette (curated and deprecated) × light/dark passes WCAG AA (≥4.5:1) for text, muted, accent and on-accent pairs, checked in the token package tests.</li>
<li><strong>Never colour alone.</strong> Invalid inputs show error text with <code>role="alert"</code>; loading keeps its label and sets <code>aria-busy</code>; required is a native attribute, not just an asterisk.</li>
<li><strong>Touch targets.</strong> 44px minimum height at md/lg on web (36px at sm for dense toolbars); ≥44dp on React Native, with <code>hitSlop</code> for sm.</li>
<li><strong>Reduced motion and forced colours</strong> are respected in the component CSS.</li>
<li><strong>Every state exists.</strong> Interactive elements ship loading, disabled, error and empty states where applicable — agents are instructed to include them, not strip them.</li>
</ul>
<h2>Per-component contracts</h2>
${sections}
<h2>Checking your usage</h2>
<p>The MCP <code>check_accessibility</code> tool statically checks a usage snippet or prop config against these rules — accessible name/label, placeholder-as-label, dialog title and controlled state, card click targets, breadcrumb current page, button-group label, kbd interactivity, typography heading order, popover/tooltip/hover-card trigger+content, sheet/drawer title+side, drawer handle honesty, field/input-group/input-otp/native-select/slider label and value rules, dropdown-menu/select/table/pagination/scroll-area rules, alert-dialog/context-menu/menubar/navigation-menu/toggle-group rules, attachment/bubble/message/message-scroller/trace rules, empty/item/marker/direction/toast rules, separator/skeleton/spinner rules, focus-outline removal, hard-coded colours — and returns findings with fixes.</p>
<div class="notice"><p>Honest limit: that check is textual, not a DOM audit. It does not replace keyboard testing, axe, or VoiceOver/TalkBack on device.</p></div>
<p>This site follows the same rules: skip link, semantic landmarks, visible focus, labelled theme switcher, and full content without JavaScript. Try the palette switcher above, then Tab through a page.</p>`;
}

function agentsPage(registry, prefix) {
  const tools = registry.tooling.mcp.tools
    .map((t) => `<tr><th scope="row"><code>${esc(t)}</code></th><td>${esc(MCP_TOOLS[t] ?? "")}</td></tr>`)
    .join("");
  return `
<p class="eyebrow">Agents &amp; MCP</p>
<h1>Built for coding agents</h1>
<p class="lede">One registry feeds the CLI, the MCP server, <a href="${prefix}llms.txt">llms.txt</a> and this site — so an agent and a human always read the same contract.</p>
<h2>Machine-readable entry points</h2>
<ul>
<li><a href="${prefix}llms.txt"><code>llms.txt</code></a> — compact install, component, theme, CLI and MCP reference for LLMs.</li>
<li><a href="${prefix}registry.json"><code>registry.json</code></a> — components, availability, variants/sizes/states, palettes and tooling, exactly as the CLI embeds it.</li>
<li><code>steadyblocks list --json</code> — the same availability data from the CLI.</li>
</ul>
<h2>MCP server</h2>
<p><code>@steadyblocks/mcp</code> speaks MCP over stdio (newline-delimited JSON-RPC), implemented with the Node standard library only. It is read-only: no tool writes files, installs packages, or reaches the network.</p>
${code(`{
  "mcpServers": {
    "steadyblocks": {
      "command": "npx",
      "args": ["-y", "@steadyblocks/mcp"]
    }
  }
}`)}
<div class="notice"><p><code>@steadyblocks/mcp@0.1.0</code> is published on npm. Working in the repo? Point your MCP client at the built server instead — <code>"command": "node", "args": ["/path/to/steadyblocks/packages/mcp/dist/index.js"]</code>.</p></div>
<table><thead><tr><th scope="col">Tool</th><th scope="col">What it does</th></tr></thead><tbody>${tools}</tbody></table>
<h2>Honest limits</h2>
<ul>
<li><code>migration_plan</code> and <code>upgrade_diff</code> are <strong>not implemented yet</strong>. They return structured <code>not_yet_implemented</code> results — never present them as working migration or version diffing. <code>steadyblocks migrate</code> says the same.</li>
<li><code>install_component</code> returns a plan with <code>executes: false</code>. It never runs installs or edits files; the CLI prints the identical steps for humans.</li>
<li><code>check_accessibility</code> is a static snippet/config check, not a full audit.</li>
<li>Svelte, Angular and Solid are detected, but their adapters are not implemented — agents must not invent <code>@steadyblocks/svelte</code> (etc.) imports.</li>
</ul>
<h2>Rules for agents</h2>
<ul>
<li>Detect the framework first (MCP <code>detect_framework</code> or <code>steadyblocks init</code>) before suggesting imports.</li>
<li>Import from the framework package root; never copy component source into <code>components/ui/</code>.</li>
<li>Use semantic tokens (<code>--sb-surface</code>, <code>--sb-text</code>, <code>--sb-accent</code>, <code>--sb-focus</code>), never hard-coded colours.</li>
<li>Preserve ARIA roles, labels, keyboard behaviour and the focus ring from the core spec. Do not remove outlines.</li>
<li>Include loading, disabled, error and empty states where applicable.</li>
</ul>
<p>Each <a href="${prefix}components/">component page</a> lists its own agent rules next to its accessibility contract.</p>`;
}

// --- Layout + build ----------------------------------------------------------

function layout({ registry, title, description, path, body }) {
  const depth = path === "" ? 0 : path.split("/").filter(Boolean).length;
  const prefix = "../".repeat(depth);
  const nav = NAV.map(([href, label]) => {
    const current = href === path ? ' aria-current="page"' : "";
    return `<li><a href="${prefix}${href || (prefix ? "" : "./")}"${current}>${esc(label)}</a></li>`;
  }).join("");
  const componentNav = registry.components
    .map((c) => {
      const href = `components/${c.name}/`;
      const current = href === path ? ' aria-current="page"' : "";
      return `<li><a href="${prefix}${href}"${current}>${esc(titleCase(c.name))}</a></li>`;
    })
    .join("");
  const paletteOptions = registry.themes.curatedPalettes
    .map((p) => `<option value="${esc(p)}">${esc(titleCase(p))}</option>`)
    .join("");
  return `<!doctype html>
<html lang="en" data-sb-palette="level" data-sb-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Steadyblocks</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${prefix}assets/tokens.css">
<link rel="stylesheet" href="${prefix}assets/button.css">
<link rel="stylesheet" href="${prefix}assets/input.css">
<link rel="stylesheet" href="${prefix}assets/dialog.css">
<link rel="stylesheet" href="${prefix}assets/card.css">
<link rel="stylesheet" href="${prefix}assets/display.css">
<link rel="stylesheet" href="${prefix}assets/form.css">
<link rel="stylesheet" href="${prefix}assets/disclosure.css">
<link rel="stylesheet" href="${prefix}assets/layout.css">
<link rel="stylesheet" href="${prefix}assets/overlay.css">
<link rel="stylesheet" href="${prefix}assets/form-advanced.css">
<link rel="stylesheet" href="${prefix}assets/data.css">
<link rel="stylesheet" href="${prefix}assets/navigation.css">
<link rel="stylesheet" href="${prefix}assets/agent-chat.css">
<link rel="stylesheet" href="${prefix}assets/feedback.css">
<link rel="stylesheet" href="${prefix}assets/advanced-inputs.css">
<link rel="stylesheet" href="${prefix}assets/final-components.css">
<link rel="stylesheet" href="${prefix}assets/site.css">
<script>(function(){try{var p=localStorage.getItem("sb-palette"),m=localStorage.getItem("sb-mode");if(p)document.documentElement.setAttribute("data-sb-palette",p);if(m==="light"||m==="dark")document.documentElement.setAttribute("data-sb-mode",m);}catch(e){}})();</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="site-header__inner">
<a class="brand" href="${prefix || "./"}">[W]rap<span>craft</span></a>
<form class="theme-switcher" aria-label="Theme">
<label>Palette <select id="sb-palette" name="palette">${paletteOptions}</select></label>
<label>Mode <select id="sb-mode" name="mode"><option value="light">Light</option><option value="dark">Dark</option></select></label>
</form>
</div></header>
<div class="layout">
<nav class="site-nav" aria-label="Documentation">
<ul>${nav}<li class="nav-heading" aria-hidden="true">Components</li>${componentNav}</ul>
<noscript><p>Theme switching needs JavaScript; all content and demos work without it in Level light.</p></noscript>
</nav>
<main id="main">
${body}
</main>
</div>
<footer class="site-footer"><div class="site-footer__inner">
<p>Steadyblocks — agent-ready UI components for React, Vue and React Native. 0.1.0 is published on npm.</p>
<p><a href="${prefix}llms.txt">llms.txt</a> · <a href="${prefix}registry.json">registry.json</a> · <a href="${prefix}agents/">Agents &amp; MCP</a></p>
</div></footer>
<script src="${prefix}assets/site.js" defer></script>
</body>
</html>
`;
}

export function renderPages(registry = loadRegistry()) {
  const pages = new Map();
  const add = (path, title, description, body) =>
    pages.set(path, layout({ registry, title, description, path, body }));
  const prefixFor = (path) => "../".repeat(path.split("/").filter(Boolean).length);

  add("", "Agent-ready UI components", "Framework-agnostic UI components with comfort tokens, accessible by contract, installed correctly by AI coding agents.", homePage(registry, ""));
  add("getting-started/", "Getting started", "Install Steadyblocks with the CLI or manually for React, Vue and React Native, and connect the MCP server.", gettingStartedPage(registry, prefixFor("getting-started/")));
  add("theming/", "Theming", "12 comfort palettes × light/dark semantic tokens via data-sb-palette and data-sb-mode.", themingPage(registry));
  add("components/", "Components", "Button, Input, Dialog, Card and display primitives for React, Vue and React Native.", componentsIndexPage(registry, prefixFor("components/")));
  for (const component of registry.components) {
    const path = `components/${component.name}/`;
    add(path, titleCase(component.name), DETAILS[component.name].summary.replace(/<[^>]+>/g, ""), componentPage(component, prefixFor(path)));
  }
  add("react-native/", "React Native", "SteadyblocksProvider, native tokens and all 67 components on React Native.", reactNativePage(registry, prefixFor("react-native/")));
  add("accessibility/", "Accessibility", "Accessibility contracts for every Steadyblocks component: native elements, visible focus, WCAG AA tokens.", accessibilityPage(registry, prefixFor("accessibility/")));
  add("agents/", "Agents & MCP", "llms.txt, registry.json and the Steadyblocks MCP server tools for AI coding agents.", agentsPage(registry, prefixFor("agents/")));
  return pages;
}

export function buildSite({ outDir = join(docsDir, "dist"), root = repoRoot } = {}) {
  const registry = loadRegistry(root);
  const pages = renderPages(registry);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, "assets"), { recursive: true });

  // Real token/component CSS from packages/tokens — demos use production styles.
  for (const name of ["tokens.css", "button.css", "input.css", "dialog.css", "card.css", "display.css", "form.css", "disclosure.css", "layout.css", "overlay.css", "form-advanced.css", "data.css", "navigation.css", "agent-chat.css", "feedback.css", "advanced-inputs.css", "final-components.css"]) {
    cpSync(join(root, "packages", "tokens", "src", name), join(outDir, "assets", name));
  }
  cpSync(join(here, "site.css"), join(outDir, "assets", "site.css"));
  cpSync(join(here, "site.js"), join(outDir, "assets", "site.js"));
  // Machine-readable entry points, copied verbatim from their single sources.
  cpSync(join(root, "llms.txt"), join(outDir, "llms.txt"));
  cpSync(join(root, "registry", "registry.json"), join(outDir, "registry.json"));

  for (const [path, html] of pages) {
    const file = join(outDir, path, "index.html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  return { outDir, pages: [...pages.keys()] };
}
