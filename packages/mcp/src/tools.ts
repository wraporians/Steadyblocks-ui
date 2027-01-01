/**
 * Steadyblocks MCP tool logic as pure exported functions. The stdio JSON-RPC
 * server in index.ts is a thin shell over `callTool`; everything testable
 * lives here. Detection/install planning is shared with the CLI via
 * @steadyblocks/cli/lib so agents and humans get identical answers.
 *
 * Honesty contract: migration_plan and upgrade_diff are structured
 * "not yet" results. Nothing here executes installs or edits files.
 */
import {
  SteadyblocksError,
  adapterFrameworks,
  componentNames,
  detectFramework,
  detectPackageManager,
  exportName,
  getComponent,
  listComponents,
  palettes,
  planInit,
  planInstall,
  plannedFrameworks,
  registryData,
  validatePalette,
  version,
  type AdapterFramework,
  type Framework,
  type PackageJsonLike,
  type PackageManager,
  type ThemeMode,
} from "@steadyblocks/cli/lib";
import { accordionSpec, alertSpec, avatarSpec, badgeSpec, buttonSpec, cardSpec, checkboxSpec, collapsibleSpec, dialogSpec, inputSpec, labelSpec, progressSpec, radioGroupSpec, separatorSpec, skeletonSpec, spinnerSpec, switchSpec, tabsSpec, textareaSpec, toggleSpec, aspectRatioSpec, breadcrumbSpec, buttonGroupSpec, kbdSpec, typographySpec, popoverSpec, tooltipSpec, hoverCardSpec, sheetSpec, drawerSpec, fieldSpec, inputGroupSpec, inputOTPSpec, nativeSelectSpec, sliderSpec, dropdownMenuSpec, selectSpec, tableSpec, paginationSpec, scrollAreaSpec, alertDialogSpec, contextMenuSpec, menubarSpec, navigationMenuSpec, toggleGroupSpec, attachmentSpec, bubbleSpec, messageSpec, messageScrollerSpec, traceSpec, emptySpec, itemSpec, markerSpec, directionSpec, toastSpec, calendarSpec, carouselSpec, comboboxSpec, commandSpec, resizableSpec, chartSpec, codeBlockSpec, dataTableSpec, datePickerSpec, questionnaireSpec, sidebarSpec, type ComponentSpec } from "@steadyblocks/core";
import {
  defaultPalette,
  fontSize,
  getNativeTokens,
  getTokens,
  paletteNames,
  curatedPaletteNames,
  deprecatedPaletteNames,
  getComfortTokens,
  comfortAttributes,
  scalesToCssVariables,
  radius,
  spacing,
  themeSelector,
  tokensToCssVariables,
  createPalette,
  validateTheme,
  exportThemeCss,
  exportThemeJson,
  exportReactNativeTheme,
  type CustomPaletteInput,
  type PaletteName,
} from "@steadyblocks/tokens";

export const tools = [
  "detect_framework",
  "list_components",
  "get_component",
  "get_tokens",
  "install_component",
  "check_accessibility",
  "migration_plan",
  "upgrade_diff",
] as const;
export type ToolName = (typeof tools)[number];

const specs: Record<string, ComponentSpec> = {
  button: buttonSpec,
  input: inputSpec,
  dialog: dialogSpec,
  card: cardSpec,
  badge: badgeSpec,
  avatar: avatarSpec,
  separator: separatorSpec,
  skeleton: skeletonSpec,
  spinner: spinnerSpec,
  progress: progressSpec,
  label: labelSpec,
  textarea: textareaSpec,
  checkbox: checkboxSpec,
  switch: switchSpec,
  "radio-group": radioGroupSpec,
  alert: alertSpec,
  accordion: accordionSpec,
  collapsible: collapsibleSpec,
  tabs: tabsSpec,
  toggle: toggleSpec,
  "aspect-ratio": aspectRatioSpec,
  breadcrumb: breadcrumbSpec,
  "button-group": buttonGroupSpec,
  kbd: kbdSpec,
  typography: typographySpec,
  popover: popoverSpec,
  tooltip: tooltipSpec,
  "hover-card": hoverCardSpec,
  sheet: sheetSpec,
  drawer: drawerSpec,
  field: fieldSpec,
  "input-group": inputGroupSpec,
  "input-otp": inputOTPSpec,
  "native-select": nativeSelectSpec,
  slider: sliderSpec,
  "dropdown-menu": dropdownMenuSpec,
  select: selectSpec,
  table: tableSpec,
  pagination: paginationSpec,
  "scroll-area": scrollAreaSpec,
  "alert-dialog": alertDialogSpec,
  "context-menu": contextMenuSpec,
  menubar: menubarSpec,
  "navigation-menu": navigationMenuSpec,
  "toggle-group": toggleGroupSpec,
  attachment: attachmentSpec,
  bubble: bubbleSpec,
  message: messageSpec,
  "message-scroller": messageScrollerSpec,
  trace: traceSpec,
  empty: emptySpec,
  item: itemSpec,
  marker: markerSpec,
  direction: directionSpec,
  toast: toastSpec,
  calendar: calendarSpec,
  carousel: carouselSpec,
  combobox: comboboxSpec,
  command: commandSpec,
  resizable: resizableSpec,
  chart: chartSpec,
  "code-block": codeBlockSpec,
  "data-table": dataTableSpec,
  "date-picker": datePickerSpec,
  questionnaire: questionnaireSpec,
  sidebar: sidebarSpec,
};

type Args = Record<string, unknown>;

function str(args: Args, key: string): string | undefined {
  const value = args[key];
  return typeof value === "string" && value.length ? value : undefined;
}

function requireStr(args: Args, key: string, tool: string): string {
  const value = str(args, key);
  if (!value) throw new SteadyblocksError("missing_argument", `${tool} requires a "${key}" string argument.`);
  return value;
}

function packageJsonArg(args: Args): PackageJsonLike | undefined {
  const pkg = args.packageJson;
  if (pkg && typeof pkg === "object") return pkg as PackageJsonLike;
  const deps = args.dependencies;
  if (deps && typeof deps === "object") {
    // Accept either a dependency map or a plain list of dependency names.
    if (Array.isArray(deps)) {
      return { dependencies: Object.fromEntries(deps.map((d) => [String(d), "*"])) };
    }
    return { dependencies: deps as Record<string, string> };
  }
  return undefined;
}

function resolveFrameworkArg(args: Args, tool: string): Framework {
  const explicit = str(args, "framework");
  if (explicit) return explicit as Framework;
  const pkg = packageJsonArg(args);
  if (pkg) return detectFramework(pkg).framework;
  throw new SteadyblocksError(
    "missing_argument",
    `${tool} needs either "framework" or "packageJson"/"dependencies" so the framework can be detected. ` +
      `Call detect_framework first. Adapters available: ${adapterFrameworks.join(", ")}.`,
  );
}

/* ------------------------------------------------------------------ */

export function detectFrameworkTool(args: Args = {}) {
  const pkg = packageJsonArg(args);
  if (!pkg) {
    throw new SteadyblocksError(
      "missing_argument",
      'detect_framework requires "packageJson" (the parsed package.json object) or "dependencies" (map or list of names).',
    );
  }
  const detection = detectFramework(pkg);
  const files = Array.isArray(args.files) ? args.files.map(String) : undefined;
  return {
    ...detection,
    packageManager: files ? detectPackageManager(files) : undefined,
    availableAdapters: [...adapterFrameworks],
    plannedAdapters: [...plannedFrameworks],
    nextStep: detection.adapterAvailable
      ? `Run \`steadyblocks init\` (or install_component) for ${detection.framework}.`
      : "No adapter for the detected framework yet — do not invent imports for it.",
  };
}

export function listComponentsTool(args: Args = {}) {
  const framework = str(args, "framework") as AdapterFramework | undefined;
  const components = listComponents().map((c) => ({
    ...c,
    ...(framework ? { available: c.availableIn.includes(framework) } : {}),
  }));
  return {
    version,
    framework: framework ?? null,
    components,
    note: "All 67 components are in React, Vue and React Native.",
  };
}

export function getComponentTool(args: Args = {}) {
  const name = requireStr(args, "name", "get_component");
  const component = getComponent(name);
  const framework = str(args, "framework") as Framework | undefined;
  const base = {
    name: component.name,
    exportName: exportName(component.name),
    status: component.status,
    spec: specs[component.name],
    specPackage: component.spec,
    variants: component.variants,
    sizes: component.sizes,
    states: component.states,
    implementations: component.implementations,
    availableIn: adapterFrameworks.filter((f) => component.implementations[f]),
    styles: component.styles,
    docs: `docs/components/${component.name}.md`,
  };
  if (!framework) return base;
  // Throws a clear SteadyblocksError when unavailable in the requested framework.
  const plan = planInstall({ component: component.name, framework });
  return {
    ...base,
    framework: plan.framework,
    importLine: plan.importLine,
    cssImports: plan.cssImports,
    installCommand: plan.installCommand,
    setupSnippet: plan.setupSnippet,
    notes: plan.notes,
  };
}

export function getTokensTool(args: Args = {}) {
  if (args.customTheme && typeof args.customTheme === "object") {
    let custom;
    try { custom = createPalette(args.customTheme as CustomPaletteInput); }
    catch (e) { throw new SteadyblocksError("invalid_custom_theme", e instanceof Error ? e.message : "Invalid customTheme."); }
    const validation = validateTheme(custom);
    return {
      palette: custom.id, name: custom.name, base: custom.base, custom: true,
      light: getTokens(custom, "light"), dark: getTokens(custom, "dark"),
      validation, css: exportThemeCss(custom), json: exportThemeJson(custom),
      reactNative: exportReactNativeTheme(custom),
      htmlAttributes: { "data-sb-palette": custom.id },
      rule: validation.pass
        ? "Custom palette passes every AA receipt. Paste the CSS after tokens.css and set data-sb-palette to the id."
        : "Custom palette FAILS named AA receipts (validation.failures). Fix those pairs before shipping; do not present it as accessible.",
    };
  }
  const palette = validatePalette(str(args, "palette") ?? defaultPalette) as PaletteName;
  const modeArg = str(args, "mode");
  if (modeArg === "system") {
    return {
      palette,
      mode: "system",
      note:
        "system is resolved at runtime: React Native SteadyblocksProvider mode=\"system\" follows OS Appearance. " +
        "Both resolved token sets are returned; on web set data-sb-mode to light or dark.",
      light: getNativeTokens(palette, "light"),
      dark: getNativeTokens(palette, "dark"),
      palettes: [...paletteNames],
      curatedPalettes: [...curatedPaletteNames],
      deprecatedPalettes: [...deprecatedPaletteNames],
      comfort: getComfortTokens(),
    };
  }
  const mode = modeArg === "dark" ? "dark" : "light";
  if (modeArg && modeArg !== "light" && modeArg !== "dark") {
    throw new SteadyblocksError("unknown_mode", `Unknown mode "${modeArg}". Use light, dark or system.`);
  }
  const tokens = getTokens(palette, mode);
  return {
    palette,
    mode,
    tokens,
    nativeTokens: getNativeTokens(palette, mode),
    cssVariables: tokensToCssVariables(tokens),
    selector: themeSelector(palette, mode),
    htmlAttributes: { "data-sb-palette": palette, "data-sb-mode": mode },
    scales: { spacing, radius, fontSize },
    scaleCssVariables: scalesToCssVariables(),
    comfort: getComfortTokens(),
    comfortAttributes: comfortAttributes(),
    palettes: [...paletteNames],
    curatedPalettes: [...curatedPaletteNames],
    deprecatedPalettes: [...deprecatedPaletteNames],
    defaultPalette,
    rule: "Style only through semantic tokens (--sb-surface, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  };
}

export function installComponentTool(args: Args = {}) {
  const component = requireStr(args, "component", "install_component");
  const framework = resolveFrameworkArg(args, "install_component");
  const files = Array.isArray(args.files) ? args.files.map(String) : undefined;
  const packageManager = (str(args, "packageManager") ??
    (files ? detectPackageManager(files) : "npm")) as PackageManager;
  const plan = planInstall({
    component,
    framework,
    packageManager,
    palette: str(args, "palette"),
    mode: str(args, "mode") as ThemeMode | undefined,
  });
  return {
    ...plan,
    steps: [
      `Run: ${plan.installCommand}`,
      ...(plan.cssImports.length
        ? [`Add CSS imports once in the app entry: ${plan.cssImports.join(" ")}`]
        : ["No CSS imports (React Native). Wrap the app root in SteadyblocksProvider once."]),
      `Import: ${plan.importLine}`,
      `Record "${plan.component}" in steadyblocks.json components (or run: steadyblocks add ${plan.component}).`,
    ],
    note: "Plan only — this tool does not execute installs or edit files. The human/agent runs the commands.",
  };
}

export function initPlanTool(args: Args = {}) {
  // Not an MCP tool of its own; exported for parity with `steadyblocks init`.
  const framework = resolveFrameworkArg(args, "init");
  return planInit({
    framework,
    packageManager: str(args, "packageManager") as PackageManager | undefined,
    palette: str(args, "palette"),
    mode: str(args, "mode") as ThemeMode | undefined,
  });
}

/* ------------------------------------------------------------------ */
/* check_accessibility: static checks against the core spec rules.     */
/* This inspects a snippet/config textually — it is not a DOM audit    */
/* and does not replace axe/VoiceOver/TalkBack testing.                */
/* ------------------------------------------------------------------ */

export interface A11yFinding {
  severity: "error" | "warning";
  rule: string;
  message: string;
  fix: string;
}

const has = (text: string, pattern: RegExp) => pattern.test(text);

export function checkAccessibilityTool(args: Args = {}) {
  const component = getComponent(requireStr(args, "component", "check_accessibility"));
  const snippet = str(args, "snippet") ?? "";
  const config = (args.config && typeof args.config === "object" ? args.config : {}) as Record<string, unknown>;
  const props = (config.props && typeof config.props === "object" ? config.props : config) as Record<string, unknown>;
  if (!snippet && !Object.keys(props).length) {
    throw new SteadyblocksError(
      "missing_argument",
      'check_accessibility requires "snippet" (usage code) or "config"/"props" (prop map) to check.',
    );
  }
  const framework = str(args, "framework");
  const isNative = framework === "react-native";
  const findings: A11yFinding[] = [];
  const checked: string[] = [];
  const prop = (name: string) => props[name] !== undefined && props[name] !== false && props[name] !== "";
  const snippetHasProp = (name: string) => has(snippet, new RegExp(`\\b${name}\\s*=`));
  const anyProp = (...names: string[]) => names.some((n) => prop(n) || snippetHasProp(n));

  // Rules that apply to every component (core spec agent rules).
  checked.push("semantic-tokens", "focus-ring-preserved");
  if (has(snippet, /#[0-9a-fA-F]{3,8}\b/) || Object.values(props).some((v) => typeof v === "string" && /#[0-9a-fA-F]{3,8}\b/.test(v))) {
    findings.push({
      severity: "warning",
      rule: "semantic-tokens",
      message: "Hard-coded colour found. Steadyblocks styling goes through semantic tokens only.",
      fix: isNative
        ? "Use tokens from useSteadyblocksTheme()/getNativeTokens(palette, mode)."
        : "Use var(--sb-surface), var(--sb-text), var(--sb-accent), var(--sb-focus), etc.",
    });
  }
  if (has(snippet, /outline\s*:\s*["']?(none|0)\b/) || has(snippet, /\boutline-none\b/)) {
    findings.push({
      severity: "error",
      rule: "focus-ring-preserved",
      message: "Focus outline is removed. The visible focus ring is part of the core spec contract.",
      fix: "Remove the outline override; keep the --sb-focus ring on :focus-visible.",
    });
  }

  if (component.name === "button") {
    checked.push("button-accessible-name", "button-native-element", "button-loading-label");
    const labelNames = isNative ? ["accessibilityLabel", "aria-label"] : ["aria-label", "accessibilityLabel"];
    // Text children: >Save<, children="Save", or a children prop with text.
    const textChildren =
      has(snippet, />\s*[A-Za-z][^<{]*</) ||
      (typeof props.children === "string" && /[A-Za-z]/.test(props.children));
    if (!textChildren && !anyProp(...labelNames)) {
      findings.push({
        severity: "error",
        rule: "button-accessible-name",
        message: "Button has no visible text label and no accessible label (icon-only buttons require one).",
        fix: isNative
          ? 'Pass accessibilityLabel="…" (string children become the label automatically).'
          : 'Pass aria-label="…" for icon-only buttons, or give the button visible text.',
      });
    }
    if (has(snippet, /<div[^>]*\bonClick\s*=/)) {
      findings.push({
        severity: "error",
        rule: "button-native-element",
        message: "Clickable <div> used as a button. The spec requires a native button element.",
        fix: `Use <Button> from the adapter package (native <button>${isNative ? " / Pressable" : ""}, Enter/Space, focus ring included).`,
      });
    }
    if ((prop("loading") || snippetHasProp("loading")) && !textChildren) {
      findings.push({
        severity: "warning",
        rule: "button-loading-label",
        message: "Loading button without a visible label: loading must keep the label visible with aria-busy.",
        fix: "Keep text children while loading; the adapter sets aria-busy/accessibilityState busy and disables activation.",
      });
    }
  }

  if (component.name === "icon") {
    checked.push("icon-decorative-or-labelled", "icon-no-emoji", "icon-tree-shakeable");
    if (has(snippet, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u)) {
      findings.push({
        severity: "error",
        rule: "icon-no-emoji",
        message: "Emoji used as an Icon. The core spec requires stroke Icon geometry, never emoji.",
        fix: 'Use an individual export such as <HomeIcon /> or <Icon name="home" />.',
      });
    }
    if (anyProp("label") && (prop("decorative") === true || snippetHasProp("decorative"))) {
      findings.push({
        severity: "warning",
        rule: "icon-decorative-or-labelled",
        message: "Icon has both label and decorative: decorative wins and the label is dropped.",
        fix: "Keep label alone for a meaningful icon, or decorative alone beside named text.",
      });
    }
    if (has(snippet, /<Icon\s[^>]*\bname\s*=/)) {
      findings.push({
        severity: "warning",
        rule: "icon-tree-shakeable",
        message: "Icon with a string name pulls all 200 icons into the bundle.",
        fix: "Prefer the individual export (for example <HomeIcon />) unless the name is genuinely dynamic.",
      });
    }
  }

  if (component.name === "input") {
    checked.push("input-visible-label", "input-placeholder-not-label", "input-error-text");
    const hasLabel = anyProp("label") || has(snippet, /<label[\s>]/);
    if (!hasLabel) {
      findings.push({
        severity: "error",
        rule: "input-visible-label",
        message: "Input has no visible label. The core spec requires a visible label always.",
        fix: 'Pass label="…" to <Input>; description/error are wired via aria-describedby automatically.',
      });
      if (anyProp("placeholder")) {
        findings.push({
          severity: "error",
          rule: "input-placeholder-not-label",
          message: "Placeholder is being used as the only label — placeholder is never the label.",
          fix: "Add a visible label; keep placeholder only as a format hint, if at all.",
        });
      }
    }
    if (anyProp("error") && props.error === true) {
      findings.push({
        severity: "warning",
        rule: "input-error-text",
        message: "Error state without error text: invalid state must not rely on colour alone.",
        fix: 'Pass error="Enter a valid email." so aria-invalid is paired with announced text.',
      });
    }
  }

  if (component.name === "dialog") {
    checked.push("dialog-title", "dialog-controlled");
    if (!anyProp("title") && !has(snippet, /aria-labelledby\s*=/)) {
      findings.push({
        severity: "error",
        rule: "dialog-title",
        message: "Dialog has no title. Title is required — it becomes the accessible name (aria-labelledby on web, accessibilityLabel on React Native).",
        fix: 'Pass title="…" to <Dialog>.',
      });
    }
    if (!anyProp("open") || !(anyProp("onClose") || has(snippet, /v-model:open/))) {
      findings.push({
        severity: "warning",
        rule: "dialog-controlled",
        message: "Dialog does not look controlled (open + onClose / v-model:open).",
        fix: "Control it: pass open and handle onClose so focus trap, Escape and focus return work as specced.",
      });
    }
  }

  if (component.name === "card") {
    checked.push("card-not-click-target", "card-heading");
    if (has(snippet, /<Card[^>]*\bon(Click|Press)\s*=/) || prop("onClick") || prop("onPress")) {
      findings.push({
        severity: "error",
        rule: "card-not-click-target",
        message: "Card has a click/press handler. A card is never a click target.",
        fix: "Put one real link/button inside the card; whole-card navigation uses the stretched link (sb-card__link).",
      });
    }
    if (!has(snippet, /CardTitle/) && !anyProp("title")) {
      findings.push({
        severity: "warning",
        rule: "card-heading",
        message: "No CardTitle found. Card titles render a heading that must fit the page outline.",
        fix: "Add <CardTitle> with the heading level that fits the surrounding outline.",
      });
    }
  }

  if (component.name === "progress") {
    checked.push("progress-label");
    if (!anyProp("label") && !has(snippet, /aria-label|aria-labelledby|accessibilityLabel/)) {
      findings.push({ severity: "error", rule: "progress-label",
        message: "Progress has no accessible label.",
        fix: 'Pass label="Upload progress" (or aria-labelledby) naming what is progressing.' });
    }
  }
  if (component.name === "avatar") {
    checked.push("avatar-name");
    if (!anyProp("name") && !has(snippet, /\bname\s*=/)) {
      findings.push({ severity: "warning", rule: "avatar-name",
        message: "Avatar has no name; initials fallback and accessible label will be empty.",
        fix: 'Pass name="Person Name" so fallback initials and the label work if the image fails.' });
    }
  }
  if (component.name === "badge") {
    checked.push("badge-not-clickable");
    if (has(snippet, /<Badge[^>]*\bon(Click|Press)\s*=/) || prop("onClick") || prop("onPress")) {
      findings.push({ severity: "error", rule: "badge-not-clickable",
        message: "Badge has a click/press handler. A badge is plain text.",
        fix: "Use Button for actions or a link for navigation; keep status meaning in the badge text." });
    }
  }

  if (["textarea", "checkbox", "switch"].includes(component.name)) {
    checked.push(`${component.name}-visible-label`);
    const hasLabel = anyProp("label", "accessibilityLabel") || has(snippet, /<label[\s>]/) || has(snippet, /aria-label\s*=/);
    if (!hasLabel) {
      findings.push({ severity: "error", rule: `${component.name}-visible-label`,
        message: `${exportName(component.name)} has no visible label. The core spec requires a visible label always.`,
        fix: `Pass label="…" to <${exportName(component.name)}>${component.name === "textarea" ? "; placeholder is never the label" : ""}.` });
    }
  }
  if (component.name === "label") {
    checked.push("label-association");
    if (!isNative && !anyProp("htmlFor", "for") && !has(snippet, /\b(htmlFor|for)\s*=/)) {
      findings.push({ severity: "warning", rule: "label-association",
        message: "Label is not associated with a control (no htmlFor/for found; wrapping the control also works).",
        fix: 'Pass htmlFor="control-id" (React) / for="control-id" (Vue) matching the control id, or wrap the control.' });
    }
  }
  if (component.name === "radio-group") {
    checked.push("radio-group-label", "radio-group-items");
    if (!anyProp("label") && !has(snippet, /<legend[\s>]/)) {
      findings.push({ severity: "error", rule: "radio-group-label",
        message: "RadioGroup has no group label (legend).",
        fix: 'Pass label="…" naming the choice; every RadioGroupItem also needs its own label.' });
    }
    if (!has(snippet, /RadioGroupItem/) && !anyProp("options", "items", "children")) {
      findings.push({ severity: "warning", rule: "radio-group-items",
        message: "No RadioGroupItem options found in the snippet.",
        fix: 'Add <RadioGroupItem value="…" label="…" /> options inside <RadioGroup>.' });
    }
  }

  if (component.name === "alert") {
    checked.push("alert-title", "alert-not-colour-alone");
    if (!anyProp("title") && !has(snippet, /AlertTitle/)) {
      findings.push({ severity: "error", rule: "alert-title",
        message: "Alert has no title. The title names what happened; colour/icon alone never carries the meaning.",
        fix: 'Pass title="…" (and description="…"), or render <AlertTitle> inside <Alert>.' });
    }
    if (has(snippet, /role\s*=\s*["'](alert|status)["']/) && anyProp("variant")) {
      findings.push({ severity: "warning", rule: "alert-not-colour-alone",
        message: "Alert role is overridden; the variant already picks alert (warning/danger) vs status (info/success).",
        fix: "Remove the role override and pick the variant that matches the urgency." });
    }
  }
  if (component.name === "accordion") {
    checked.push("accordion-items", "accordion-trigger-labels");
    if (!has(snippet, /AccordionItem/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "accordion-items",
        message: "No AccordionItem found in the snippet.",
        fix: 'Add <AccordionItem value="…"><AccordionTrigger>…</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>.' });
    }
    if (has(snippet, /AccordionTrigger[^>]*>\s*(Click here|More|Details)\s*</i)) {
      findings.push({ severity: "warning", rule: "accordion-trigger-labels",
        message: "Accordion trigger label does not describe its panel.",
        fix: "Label each trigger with the section it expands, e.g. \"Shipping and returns\"." });
    }
  }
  if (component.name === "collapsible") {
    checked.push("collapsible-trigger-label");
    if (!has(snippet, /CollapsibleTrigger/) && !anyProp("children", "label")) {
      findings.push({ severity: "warning", rule: "collapsible-trigger-label",
        message: "No CollapsibleTrigger found; the trigger label must describe what expands.",
        fix: 'Add <CollapsibleTrigger>Show advanced options</CollapsibleTrigger>.' });
    }
  }
  if (component.name === "tabs") {
    checked.push("tabs-list-label", "tabs-items");
    if (!has(snippet, /TabsList/) || (!has(snippet, /<TabsList[^>]*\b(label|aria-label|accessibilityLabel)\s*=/) && !anyProp("label"))) {
      findings.push({ severity: "warning", rule: "tabs-list-label",
        message: "TabsList has no accessible label naming the tab set.",
        fix: 'Pass label="…" to <TabsList> (accessibilityLabel on React Native).' });
    }
    if (!has(snippet, /TabsTrigger/) || !has(snippet, /TabsContent/)) {
      findings.push({ severity: "warning", rule: "tabs-items",
        message: "Tabs need TabsTrigger + TabsContent pairs sharing a value.",
        fix: 'Add <TabsTrigger value="…">…</TabsTrigger> and matching <TabsContent value="…">…</TabsContent>.' });
    }
  }
  if (component.name === "toggle") {
    checked.push("toggle-accessible-name");
    const textChildren =
      has(snippet, />\s*[A-Za-z][^<{]*</) ||
      (typeof props.children === "string" && /[A-Za-z]/.test(props.children));
    if (!textChildren && !anyProp("aria-label", "accessibilityLabel", "label")) {
      findings.push({ severity: "error", rule: "toggle-accessible-name",
        message: "Toggle has no visible label and no accessible label (icon-only toggles require one).",
        fix: isNative
          ? 'Pass accessibilityLabel="…" (string children become the label automatically).'
          : 'Pass aria-label="…" for icon-only toggles, or give the toggle visible text.' });
    }
  }

  if (component.name === "aspect-ratio") {
    checked.push("aspect-ratio-child-name", "aspect-ratio-value");
    if (has(snippet, /<img(?![^>]*\balt\s*=)/) || (has(snippet, /<AspectRatio/) && !has(snippet, /alt\s*=|aria-label|accessibilityLabel|title\s*=/))) {
      findings.push({ severity: "warning", rule: "aspect-ratio-child-name",
        message: "AspectRatio child has no accessible name found; the ratio box does not name the media inside it.",
        fix: 'Give the child alt text (or alt="" when decorative), a title on embeds, or accessibilityLabel on React Native.' });
    }
    if (has(snippet, /ratio\s*=\s*\{?\s*(0|-[\d.]+)\s*\}?/) || (typeof props.ratio === "number" && !(props.ratio > 0))) {
      findings.push({ severity: "error", rule: "aspect-ratio-value",
        message: "AspectRatio ratio must be a positive width/height number; invalid values fall back to 16/9.",
        fix: "Pass ratio={16 / 9}, ratio={4 / 3} or ratio={1}." });
    }
  }
  if (component.name === "breadcrumb") {
    checked.push("breadcrumb-label", "breadcrumb-current-page", "breadcrumb-items");
    if (has(snippet, /label\s*=\s*["']\s*["']/) || props.label === "") {
      findings.push({ severity: "error", rule: "breadcrumb-label",
        message: "Breadcrumb label is empty; the nav landmark needs a name (default \"Breadcrumb\").",
        fix: 'Omit label for the default, or pass label="Breadcrumb"; rename only with several breadcrumbs on one page.' });
    }
    if (has(snippet, /BreadcrumbLink[^>]*aria-current/) || has(snippet, /<BreadcrumbPage[^>]*\bhref\s*=/)) {
      findings.push({ severity: "error", rule: "breadcrumb-current-page",
        message: "Current page is rendered as a link; it must be plain text with aria-current=\"page\".",
        fix: "Use <BreadcrumbPage> for the current page and <BreadcrumbLink href> only for ancestors." });
    }
    if (!has(snippet, /items\s*=|BreadcrumbItem|BreadcrumbLink/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "breadcrumb-items",
        message: "No breadcrumb items found in the snippet.",
        fix: 'Pass items={[{ label: "Home", href: "/" }, { label: "Settings", current: true }]} or compose BreadcrumbList/Item/Link/Page parts.' });
    }
  }
  if (component.name === "button-group") {
    checked.push("button-group-label", "button-group-children");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "button-group-label",
        message: "ButtonGroup has no accessible label naming the set (role=group).",
        fix: isNative ? 'Pass label="Text alignment" (accessibilityLabel on React Native).' : 'Pass label="Text alignment" so the group is announced as a named set.' });
    }
    if (has(snippet, /<div[^>]*\bonClick\s*=/) || prop("onClick")) {
      findings.push({ severity: "error", rule: "button-group-children",
        message: "Clickable <div> inside ButtonGroup; children must be real buttons/links with their own semantics.",
        fix: "Use <Button> or <Toggle> children; grouping adds no roles to them." });
    }
  }
  if (component.name === "kbd") {
    checked.push("kbd-not-interactive", "kbd-symbol-name");
    if (has(snippet, /<Kbd[^>]*\bon(Click|Press)\s*=/) || prop("onClick") || prop("onPress")) {
      findings.push({ severity: "error", rule: "kbd-not-interactive",
        message: "Kbd has a click/press handler; a keyboard key label is plain text, never interactive.",
        fix: "Use Button for actions; keep Kbd for documenting the shortcut next to the action." });
    }
    if (has(snippet, />\s*[⌘⌥⇧⌃]\s*</) && !anyProp("aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "kbd-symbol-name",
        message: "Symbol-only key (⌘/⌥/⇧/⌃) with no spelled-out name for screen readers.",
        fix: isNative ? 'Pass accessibilityLabel="Command" or spell the key out in adjacent text.' : 'Pass aria-label="Command" or spell the key out in adjacent text.' });
    }
  }
  if (component.name === "typography") {
    checked.push("typography-heading-order", "typography-variant");
    const variant = typeof props.variant === "string" ? props.variant : undefined;
    const snippetVariant = snippet.match(/variant\s*=\s*["'](h[1-4]|lead|body|small|muted|code)["']/)?.[1];
    if ((variant && !["h1", "h2", "h3", "h4", "lead", "body", "small", "muted", "code"].includes(variant))) {
      findings.push({ severity: "error", rule: "typography-variant",
        message: `Unknown Typography variant "${variant}".`,
        fix: "Use h1, h2, h3, h4, lead, body, small, muted or code." });
    }
    if ((variant === "h1" || snippetVariant === "h1") && !anyProp("as")) {
      findings.push({ severity: "warning", rule: "typography-heading-order",
        message: "Typography variant h1 renders the page <h1>; there must be exactly one, and heading levels must not skip.",
        fix: 'If this is not the page title, keep the visual variant and set as="h2"/"h3" to fit the outline.' });
    }
  }

  if (component.name === "popover") {
    checked.push("popover-trigger-content", "popover-trigger-label");
    if (!has(snippet, /PopoverTrigger/) || !has(snippet, /PopoverContent/)) {
      findings.push({ severity: "warning", rule: "popover-trigger-content",
        message: "Popover needs PopoverTrigger + PopoverContent parts so aria-haspopup/expanded/controls wire up.",
        fix: 'Add <PopoverTrigger>Filters</PopoverTrigger> and <PopoverContent>…</PopoverContent> inside <Popover>.' });
    }
    if (has(snippet, /PopoverTrigger[^>]*>\s*(Click here|More|Details)\s*</i)) {
      findings.push({ severity: "warning", rule: "popover-trigger-label",
        message: "Popover trigger label does not name what opens.",
        fix: "Label the trigger with the panel it opens, e.g. \"Filters\" or \"Share options\"." });
    }
  }
  if (component.name === "tooltip") {
    checked.push("tooltip-content-text", "tooltip-not-interactive", "tooltip-trigger-label");
    if (!has(snippet, /TooltipContent/) && !anyProp("content", "children", "hint")) {
      findings.push({ severity: "warning", rule: "tooltip-content-text",
        message: "No TooltipContent found; the tooltip needs short plain-text hint content.",
        fix: 'Add <TooltipContent>Save changes</TooltipContent> next to <TooltipTrigger>.' });
    }
    if (has(snippet, /<TooltipContent[\s\S]*?<(button|a|input|select|textarea|Button|Input)\b/i)) {
      findings.push({ severity: "error", rule: "tooltip-not-interactive",
        message: "Tooltip contains interactive content. Tooltips are plain text only and never focusable.",
        fix: "Move links/buttons into a Popover; keep the tooltip a short hint." });
    }
    if (has(snippet, /TooltipTrigger[^>]*>\s*[×✕⌘⚙]\s*</) && !anyProp("aria-label", "accessibilityLabel", "label")) {
      findings.push({ severity: "error", rule: "tooltip-trigger-label",
        message: "Icon-only tooltip trigger has no accessible label; a tooltip never replaces the label.",
        fix: isNative ? 'Pass accessibilityLabel="…" on TooltipTrigger.' : 'Pass aria-label="…" on TooltipTrigger.' });
    }
  }
  if (component.name === "hover-card") {
    checked.push("hover-card-trigger-content", "hover-card-not-essential");
    if (!has(snippet, /HoverCardTrigger/) || !has(snippet, /HoverCardContent/)) {
      findings.push({ severity: "warning", rule: "hover-card-trigger-content",
        message: "HoverCard needs HoverCardTrigger + HoverCardContent parts.",
        fix: 'Add <HoverCardTrigger href="…">…</HoverCardTrigger> and <HoverCardContent>…</HoverCardContent>.' });
    }
    if (has(snippet, /HoverCardTrigger(?![^>]*\bhref\s*=)[^>]*>\s*[A-Za-z]/) && !anyProp("href")) {
      findings.push({ severity: "warning", rule: "hover-card-not-essential",
        message: "HoverCard trigger has no href; the preview must not be the only path to the destination.",
        fix: "Give the trigger a real href (or a button action) that works without hovering." });
    }
  }
  if (component.name === "sheet" || component.name === "drawer") {
    const Name = exportName(component.name);
    checked.push(`${component.name}-title`, `${component.name}-side`);
    if (!anyProp("title") && !has(snippet, new RegExp(`${Name}Content[^>]*\\btitle\\s*=`))) {
      findings.push({ severity: "error", rule: `${component.name}-title`,
        message: `${Name}Content has no title. Title is required — it becomes the accessible name via aria-labelledby.`,
        fix: `Pass title="…" to <${Name}Content>.` });
    }
    const side = typeof props.side === "string" ? props.side : snippet.match(/\bside\s*=\s*["']([a-z]+)["']/)?.[1];
    if (side && !["top", "bottom", "left", "right"].includes(side)) {
      findings.push({ severity: "error", rule: `${component.name}-side`,
        message: `Unknown ${Name} side "${side}".`,
        fix: "Use side top, bottom, left or right." });
    }
    if (component.name === "drawer") {
      checked.push("drawer-handle-honest");
      if (has(snippet, /onDrag|swipe|draggable/i) || prop("onDrag")) {
        findings.push({ severity: "warning", rule: "drawer-handle-honest",
          message: "Drawer drag/swipe handling found; the handle is visual only in this release, with no swipe-to-dismiss.",
          fix: "Close via Escape, the close button or the overlay; do not promise drag-to-dismiss." });
      }
    }
  }


  if (component.name === "separator") {
    checked.push("separator-decorative");
    if (has(snippet, /<Separator[^>]*\bon(Click|Press)\s*=/) || prop("onClick") || prop("onPress")) {
      findings.push({ severity: "error", rule: "separator-decorative",
        message: "Separator has a click/press handler; a divider is never interactive.",
        fix: "Use Button for actions; keep Separator decorative (or decorative={false} for a semantic divider)." });
    }
  }
  if (component.name === "skeleton") {
    checked.push("skeleton-hidden-announced");
    if (!has(snippet, /SkeletonRegion|aria-busy|role\s*=\s*["']status["']|accessibilityLabel/) && !anyProp("label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "skeleton-hidden-announced",
        message: "Skeleton region has no loading announcement; skeletons are aria-hidden placeholders.",
        fix: 'Wrap the content in SkeletonRegion (loading + label + fallback), or put aria-busy="true" and a status label (e.g. role="status" "Loading projects") on the region.' });
    }
  }
  if (component.name === "spinner") {
    checked.push("spinner-label");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "spinner-label",
        message: "Spinner has no label naming the task in progress.",
        fix: 'Pass label="Saving" (accessibilityLabel on React Native).' });
    }
  }

  if (component.name === "field") {
    checked.push("field-label", "field-single-control");
    if (!anyProp("label") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "field-label",
        message: "Field has no visible label. The label names the control inside it.",
        fix: 'Pass label="…" to <Field>; description/error wire aria-describedby and aria-invalid automatically.' });
    }
    if (has(snippet, /<(Input|Textarea|NativeSelect|Slider|InputOTP|InputGroup)[^>]*\blabel\s*=/) && anyProp("label")) {
      findings.push({ severity: "warning", rule: "field-single-control",
        message: "Both Field and the control inside carry a label; the control would announce twice.",
        fix: "Keep the label on Field only and remove label from the inner control." });
    }
  }
  if (component.name === "input-group") {
    checked.push("input-group-label", "input-group-addon-label");
    if (!anyProp("label", "groupLabel", "aria-label", "accessibilityLabel") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "input-group-label",
        message: "InputGroup has no visible label; an addon symbol is never the label.",
        fix: 'Pass label="Price" (the group and input are named from it); keep the addon decorative or label it with prefixLabel/suffixLabel.' });
    }
    if (has(snippet, /prefix\s*=\s*["'][^"']*(USD|EUR|GBP|kg|cm|%)/i) && !anyProp("prefixLabel")) {
      findings.push({ severity: "warning", rule: "input-group-addon-label",
        message: "Meaningful prefix addon has no prefixLabel; decorative addons are aria-hidden.",
        fix: 'Pass prefixLabel="US dollars" so the unit is wired to the input via aria-describedby.' });
    }
  }
  if (component.name === "input-otp") {
    checked.push("input-otp-label", "input-otp-autocomplete", "input-otp-single-input");
    if (!anyProp("label", "aria-label", "accessibilityLabel") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "input-otp-label",
        message: "InputOTP has no visible label naming the code.",
        fix: 'Pass label="Verification code" to <InputOTP>.' });
    }
    if (has(snippet, /autoComplete\s*=\s*["'](off|none)["']|autocomplete\s*=\s*["'](off|none)["']/)) {
      findings.push({ severity: "error", rule: "input-otp-autocomplete",
        message: "One-time-code autocomplete is disabled; SMS autofill and paste must keep working.",
        fix: 'Remove the override — InputOTP sets autocomplete="one-time-code" and the numeric keyboard itself.' });
    }
    if ((snippet.match(/<InputOTP/g) ?? []).length > 1 || has(snippet, /maxLength\s*=\s*\{?1\}?/)) {
      findings.push({ severity: "warning", rule: "input-otp-single-input",
        message: "This looks like one input per digit; InputOTP is a single input over segment boxes.",
        fix: "Render one <InputOTP length={6} />; paste and autofill fill the whole code." });
    }
  }
  if (component.name === "native-select") {
    checked.push("native-select-label", "native-select-options", "native-select-placeholder");
    if (!anyProp("label", "aria-label", "accessibilityLabel") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "native-select-label",
        message: "NativeSelect has no visible label; the placeholder option is never the label.",
        fix: 'Pass label="Country" and placeholder="Choose a country" as the empty first option.' });
    }
    if (!anyProp("options", "children") && !has(snippet, /<option[\s>]/)) {
      findings.push({ severity: "warning", rule: "native-select-options",
        message: "No options found; NativeSelect needs options (or option children on web) with stable values and plain-text labels.",
        fix: 'Pass options={[{ value: "in", label: "India" }]}; mark unavailable choices disabled instead of removing them.' });
    }
    if (anyProp("placeholder") && !anyProp("label")) {
      findings.push({ severity: "error", rule: "native-select-placeholder",
        message: "Placeholder is being used as the only label.",
        fix: "Add a visible label; keep placeholder as the empty first option only." });
    }
  }
  if (component.name === "slider") {
    checked.push("slider-label", "slider-value-text", "slider-range");
    if (!anyProp("label", "aria-label", "accessibilityLabel") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "slider-label",
        message: "Slider has no visible label naming what is being adjusted.",
        fix: 'Pass label="Volume" to <Slider>; the current value shows as text next to it.' });
    }
    if (!anyProp("unit", "valueText", "aria-valuetext")) {
      findings.push({ severity: "warning", rule: "slider-value-text",
        message: "Slider value has no unit/valueText; screen readers would announce a bare number.",
        fix: 'Pass unit="%" or valueText={(v) => `${v} percent`} so aria-valuetext carries meaning.' });
    }
    const min = typeof props.min === "number" ? props.min : undefined;
    const max = typeof props.max === "number" ? props.max : undefined;
    const step = typeof props.step === "number" ? props.step : undefined;
    if ((min !== undefined && max !== undefined && max <= min) || (step !== undefined && !(step > 0))) {
      findings.push({ severity: "error", rule: "slider-range",
        message: "Slider range is invalid (max must be above min, step must be positive); adapters sanitise it, but the intent is unclear.",
        fix: "Pass a real range, e.g. min={0} max={100} step={5}." });
    }
  }

  if (component.name === "dropdown-menu") {
    checked.push("dropdown-menu-trigger", "dropdown-menu-items", "dropdown-menu-destructive");
    if (!has(snippet, /DropdownMenuTrigger/) && !anyProp("trigger", "label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "dropdown-menu-trigger",
        message: "DropdownMenu has no trigger naming the actions it opens.",
        fix: 'Render <DropdownMenuTrigger>Actions</DropdownMenuTrigger> inside <DropdownMenu>.' });
    }
    if (!has(snippet, /DropdownMenuItem/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "dropdown-menu-items",
        message: "No DropdownMenuItem found; menu items are actions with text labels.",
        fix: "Add items with onSelect handlers; use Select for choosing a value, links for navigation." });
    }
    if (has(snippet, /variant\s*=\s*["']destructive["']/) && !has(snippet, /delete|remove|revoke|discard/i)) {
      findings.push({ severity: "warning", rule: "dropdown-menu-destructive",
        message: "Destructive menu item label does not say the destructive action; colour alone is not enough.",
        fix: 'Name it explicitly, e.g. "Delete project", with variant="destructive".' });
    }
  }
  if (component.name === "select") {
    checked.push("select-label", "select-options", "select-placeholder");
    if (!anyProp("label", "aria-label", "accessibilityLabel") && !has(snippet, /<label[\s>]/)) {
      findings.push({ severity: "error", rule: "select-label",
        message: "Select has no visible label; the placeholder is never the label.",
        fix: 'Pass label="Country" and placeholder="Choose a country" as the prompt only.' });
    }
    if (!anyProp("options", "children")) {
      findings.push({ severity: "warning", rule: "select-options",
        message: "No options found; Select needs options with stable values and text labels.",
        fix: 'Pass options={[{ value: "in", label: "India" }]}; group with the group field.' });
    }
    if (anyProp("placeholder") && !anyProp("label")) {
      findings.push({ severity: "error", rule: "select-placeholder",
        message: "Placeholder is being used as the only label.",
        fix: "Add a visible label; keep placeholder as the empty-state prompt only." });
    }
  }
  if (component.name === "table") {
    checked.push("table-caption", "table-headers", "table-empty");
    if (!anyProp("caption", "aria-label", "accessibilityLabel") && !has(snippet, /TableCaption|<caption[\s>]/)) {
      findings.push({ severity: "error", rule: "table-caption",
        message: "Table has no caption naming the data.",
        fix: 'Pass caption="Projects" (or render TableCaption) so the table is named.' });
    }
    if (!has(snippet, /TableHead|<th[\s>]/) && !anyProp("columns", "headers")) {
      findings.push({ severity: "warning", rule: "table-headers",
        message: "No column headers found; tabular data needs scope=col headers.",
        fix: "Render TableHeader/TableHead cells naming each column; sortable headers expose aria-sort." });
    }
    if (has(snippet, /empty|no results|loading/i) && !has(snippet, /role\s*=\s*["']status["']|aria-busy/)) {
      findings.push({ severity: "warning", rule: "table-empty",
        message: "Empty/loading table state may not be announced.",
        fix: 'Put the empty/loading text in a row and announce loading with aria-busy or role="status".' });
    }
  }
  if (component.name === "pagination") {
    checked.push("pagination-label", "pagination-current", "pagination-range");
    if (has(snippet, /<Pagination[\s>]/) && !has(snippet, /aria-label/) && !anyProp("aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "pagination-label",
        message: "Pagination nav uses the default label; multiple paginations on one page need distinct labels.",
        fix: 'Pass aria-label="Search results pages" when the page has more than one pagination.' });
    }
    if (!has(snippet, /current|aria-current/) && !anyProp("current", "page")) {
      findings.push({ severity: "error", rule: "pagination-current",
        message: "No current page marked; exactly one item must carry aria-current=\"page\".",
        fix: "Mark the current PaginationLink with current; build items from paginationRange(page, totalPages)." });
    }
    if (!has(snippet, /PaginationPrevious/) || !has(snippet, /PaginationNext/)) {
      findings.push({ severity: "warning", rule: "pagination-range",
        message: "Previous/next controls not found; they should disable at the ends instead of disappearing.",
        fix: "Render PaginationPrevious and PaginationNext with page/totalPages so ends disable honestly." });
    }
  }
  if (component.name === "scroll-area") {
    checked.push("scroll-area-label", "scroll-area-bounds", "scroll-area-nesting");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "scroll-area-label",
        message: "ScrollArea has no label; an unlabelled scroll region is a keyboard trap with no name.",
        fix: 'Pass label="Release notes" naming the scrollable content.' });
    }
    if (!anyProp("maxHeight", "maxWidth", "style", "className")) {
      findings.push({ severity: "warning", rule: "scroll-area-bounds",
        message: "ScrollArea has no height/width bound; unbounded content belongs in page flow.",
        fix: "Set maxHeight (or maxWidth for horizontal) so the region actually scrolls." });
    }
    if ((snippet.match(/<ScrollArea/g) ?? []).length > 1) {
      findings.push({ severity: "warning", rule: "scroll-area-nesting",
        message: "Multiple ScrollAreas in one snippet; nested scroll regions trap wheel and keyboard scrolling.",
        fix: "Keep one scroll area per region; let the page scroll the rest." });
    }
  }

  if (component.name === "alert-dialog") {
    checked.push("alert-dialog-title", "alert-dialog-description", "alert-dialog-confirm-label");
    if (!anyProp("title")) {
      findings.push({ severity: "error", rule: "alert-dialog-title",
        message: "AlertDialog has no title naming the decision.",
        fix: 'Pass title="Delete this project?" to AlertDialogContent.' });
    }
    if (!anyProp("description")) {
      findings.push({ severity: "error", rule: "alert-dialog-description",
        message: "AlertDialog has no description stating the consequence.",
        fix: 'Pass description="This permanently deletes the project and cannot be undone."' });
    }
    if (!anyProp("confirmLabel")) {
      findings.push({ severity: "error", rule: "alert-dialog-confirm-label",
        message: "AlertDialog has no confirmLabel naming the action.",
        fix: 'Pass confirmLabel="Delete project" — never a generic "OK"/"Yes".' });
    } else if (has(snippet, /confirmLabel\s*=\s*["'](ok|yes|confirm)["']/i)
      || (typeof props.confirmLabel === "string"
        && /^(ok|yes|confirm)$/i.test(props.confirmLabel.trim()))) {
      findings.push({ severity: "error", rule: "alert-dialog-confirm-label",
        message: "Confirm label is generic; it must name the destructive action in text.",
        fix: 'Use confirmLabel="Delete project" with variant="destructive".' });
    }
  }
  if (component.name === "context-menu") {
    checked.push("context-menu-label", "context-menu-items", "context-menu-destructive");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "context-menu-label",
        message: "ContextMenu has no label naming what the actions apply to.",
        fix: 'Pass label="Project actions" to <ContextMenu>; the menu takes that name.' });
    }
    if (!has(snippet, /ContextMenuItem/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "context-menu-items",
        message: "No ContextMenuItem found; items are actions with text labels.",
        fix: "Add items with onSelect handlers, and keep the same actions reachable without right-click/long-press." });
    }
    if (has(snippet, /variant\s*=\s*["']destructive["']/) && !has(snippet, /delete|remove|revoke|discard/i)) {
      findings.push({ severity: "warning", rule: "context-menu-destructive",
        message: "Destructive context-menu item label does not say the destructive action; colour alone is not enough.",
        fix: 'Name it explicitly, e.g. "Delete project", with variant="destructive".' });
    }
  }
  if (component.name === "menubar") {
    checked.push("menubar-label", "menubar-menus", "menubar-items");
    if (has(snippet, /<Menubar[\s>]/) && !anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "menubar-label",
        message: "Menubar uses the default label; name the command set it belongs to.",
        fix: 'Pass label="Project commands" to <Menubar>.' });
    }
    if (!has(snippet, /MenubarMenu/) && !anyProp("menus", "children")) {
      findings.push({ severity: "error", rule: "menubar-menus",
        message: "No MenubarMenu found; a menubar is a row of menus (File/Edit/View).",
        fix: 'Render <MenubarMenu value="file"><MenubarTrigger>File</MenubarTrigger>…</MenubarMenu>.' });
    }
    if (!has(snippet, /MenubarItem/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "menubar-items",
        message: "No MenubarItem found; menu items are actions with text labels.",
        fix: "Add items with onSelect handlers; use NavigationMenu for site links." });
    }
  }
  if (component.name === "navigation-menu") {
    checked.push("navigation-menu-label", "navigation-menu-links", "navigation-menu-current");
    if (has(snippet, /<NavigationMenu[\s>]/) && !anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "navigation-menu-label",
        message: "NavigationMenu uses the default landmark label; multiple navs need distinct labels.",
        fix: 'Pass label="Main" (or "Footer") so each nav landmark is distinguishable.' });
    }
    if (!has(snippet, /NavigationMenuLink/) && !anyProp("links", "children")) {
      findings.push({ severity: "warning", rule: "navigation-menu-links",
        message: "No NavigationMenuLink found; navigation entries must remain real links.",
        fix: 'Render <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>; never menuitems for navigation.' });
    }
    if (has(snippet, /NavigationMenuLink/) && !has(snippet, /active|aria-current/)) {
      findings.push({ severity: "warning", rule: "navigation-menu-current",
        message: "No current-page link marked; the active page needs aria-current=\"page\".",
        fix: "Mark the current page link with active." });
    }
  }
  if (component.name === "toggle-group") {
    checked.push("toggle-group-label", "toggle-group-items", "toggle-group-type");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "toggle-group-label",
        message: "ToggleGroup has no label naming the set.",
        fix: 'Pass label="Text alignment" to <ToggleGroup>.' });
    }
    if (!has(snippet, /ToggleGroupItem/) && !anyProp("items", "children")) {
      findings.push({ severity: "warning", rule: "toggle-group-items",
        message: "No ToggleGroupItem found; items are aria-pressed buttons with values.",
        fix: 'Add <ToggleGroupItem value="left">Left</ToggleGroupItem> entries.' });
    }
    if (typeof props.type === "string" && !["single", "multiple"].includes(props.type)) {
      findings.push({ severity: "error", rule: "toggle-group-type",
        message: "ToggleGroup type must be \"single\" or \"multiple\".",
        fix: 'Use type="single" (string value) or type="multiple" (string[] value).' });
    }
  }

  if (component.name === "attachment") {
    checked.push("attachment-name", "attachment-metadata", "attachment-remove-label", "attachment-status");
    if (!anyProp("name")) {
      findings.push({ severity: "error", rule: "attachment-name",
        message: "Attachment has no name; the file name labels the group and the remove action.",
        fix: 'Pass name="report.pdf" (the visible file name).' });
    }
    if (!anyProp("sizeBytes", "mimeType", "size", "type")) {
      findings.push({ severity: "warning", rule: "attachment-metadata",
        message: "Attachment has no size/type metadata; users cannot tell files apart or judge download cost.",
        fix: 'Pass sizeBytes and mimeType so "PDF · 1.5 KB · Ready" renders as text.' });
    }
    if (has(snippet, /onRemove|@remove|removable/) && has(snippet, /removeLabel\s*=\s*["'](x|remove|delete)["']/i)) {
      findings.push({ severity: "error", rule: "attachment-remove-label",
        message: "Remove label does not name the file; with several attachments it is ambiguous.",
        fix: 'Drop removeLabel (defaults to "Remove attachment <file name>") or name the file explicitly.' });
    }
    if (typeof props.status === "string" && !["ready", "uploading", "error"].includes(props.status)) {
      findings.push({ severity: "error", rule: "attachment-status",
        message: "Attachment status must be ready, uploading or error.",
        fix: 'Use status="uploading" with progress 0-100, status="error" with retry nearby.' });
    }
  }
  if (component.name === "bubble") {
    checked.push("bubble-variant", "bubble-message", "bubble-interactive");
    if (typeof props.variant === "string" && !["user", "assistant", "system", "tool"].includes(props.variant)) {
      findings.push({ severity: "error", rule: "bubble-variant",
        message: "Bubble variant must be user, assistant, system or tool.",
        fix: 'Use variant="user" for own messages (aligns end), "assistant" otherwise.' });
    }
    if (has(snippet, /<Bubble[\s>]/) && !has(snippet, /<Message[\s>]/) && !anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "bubble-message",
        message: "Bubble without a Message or label has no author/time/status semantics.",
        fix: "Wrap it in <Message author=…> or pass label naming the sender." });
    }
    if (has(snippet, /<Bubble[^>]*(onClick|@click|onPress)/)) {
      findings.push({ severity: "error", rule: "bubble-interactive",
        message: "Bubble is not a click target; actions belong in real buttons.",
        fix: "Render a labelled button in the Message footer instead of onClick on Bubble." });
    }
  }
  if (component.name === "message") {
    checked.push("message-author", "message-time", "message-status");
    if (!anyProp("author")) {
      findings.push({ severity: "error", rule: "message-author",
        message: "Message has no author; sender identity must be text, not alignment/colour alone.",
        fix: 'Pass author="You" / author="Steadyblocks agent" (person, agent or system name).' });
    }
    if (anyProp("time") && !anyProp("dateTime", "datetime")) {
      findings.push({ severity: "warning", rule: "message-time",
        message: "Message time has no dateTime; the <time> element should be machine-readable.",
        fix: 'Pass dateTime="2026-12-21T10:42:00+05:30" alongside time="10:42".' });
    }
    if (typeof props.status === "string"
      && !["sending", "sent", "delivered", "read", "failed", "streaming"].includes(props.status)) {
      findings.push({ severity: "error", rule: "message-status",
        message: "Message status must be sending, sent, delivered, read, failed or streaming.",
        fix: 'Use status="failed" with a retry button, status="streaming" while generating.' });
    } else if (has(snippet, /status\s*=\s*["']failed["']/) && !has(snippet, /retry/i)) {
      findings.push({ severity: "warning", rule: "message-status",
        message: "Failed message without a retry action strands the user.",
        fix: "Add a labelled Retry button next to the failure text." });
    }
  }
  if (component.name === "message-scroller") {
    checked.push("message-scroller-label", "message-scroller-bounds", "message-scroller-messages", "message-scroller-latest");
    if (has(snippet, /<MessageScroller[\s>]/) && !anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "message-scroller-label",
        message: "MessageScroller uses the default log label; multiple conversations need distinct labels.",
        fix: 'Pass label="Support conversation" naming this log.' });
    }
    if (!anyProp("maxHeight", "style", "className")) {
      findings.push({ severity: "warning", rule: "message-scroller-bounds",
        message: "MessageScroller has no height bound; the log will grow the page instead of scrolling.",
        fix: "Set maxHeight so history scrolls inside the log viewport." });
    }
    if (!has(snippet, /<Message[\s>]/) && !anyProp("children", "messages")) {
      findings.push({ severity: "warning", rule: "message-scroller-messages",
        message: "No Message children found; the log announces appended Message articles.",
        fix: "Render <Message> children in chronological order, appending new ones at the end." });
    }
    if (has(snippet, /showScrollButton\s*=\s*\{?false/) || props.showScrollButton === false) {
      findings.push({ severity: "warning", rule: "message-scroller-latest",
        message: "Scroll-to-latest button disabled; readers in history lose the way back.",
        fix: "Keep showScrollButton so the labelled latest button appears when scrolled up." });
    }
  }
  if (component.name === "trace") {
    checked.push("trace-steps", "trace-step-status", "trace-label");
    if (!anyProp("steps")) {
      findings.push({ severity: "error", rule: "trace-steps",
        message: "Trace has no steps; it renders the agent run from step data.",
        fix: 'Pass steps={[{ id, label, status: "succeeded", durationMs }]} with stable ids.' });
    }
    if (Array.isArray(props.steps)) {
      const bad = props.steps.filter((step) => {
        const status = (step as Record<string, unknown>)?.status;
        return typeof status !== "string"
          || !["pending", "running", "succeeded", "failed", "skipped"].includes(status);
      });
      if (bad.length) {
        findings.push({ severity: "error", rule: "trace-step-status",
          message: "Trace step status must be pending, running, succeeded, failed or skipped.",
          fix: "Map tool states onto the five trace statuses; status renders as words plus duration." });
      }
    }
    if (has(snippet, /<Trace[\s>]/) && !anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "trace-label",
        message: "Trace uses the default region label; several runs on one page need distinct labels.",
        fix: 'Pass label="Agent trace — invoice run" naming this run.' });
    }
  }

  if (component.name === "empty") {
    checked.push("empty-title", "empty-description", "empty-action", "empty-heading-level");
    if (!anyProp("title")) {
      findings.push({ severity: "error", rule: "empty-title",
        message: "Empty has no title; the title is the heading and the status announcement.",
        fix: 'Pass title="No projects yet" naming what is empty.' });
    }
    if (!anyProp("description")) {
      findings.push({ severity: "warning", rule: "empty-description",
        message: "Empty has no description; users need why it is empty and what to do next.",
        fix: 'Add description="Create your first project to get started."' });
    }
    if (!anyProp("actionLabel", "children") && !has(snippet, /EmptyAction|<button|<Button|<a[\s>]/)) {
      findings.push({ severity: "warning", rule: "empty-action",
        message: "Empty has no recovery action; a dead-end empty state strands the user.",
        fix: 'Pass actionLabel="Create project" with onAction/href, or render an action button as children.' });
    }
    if (typeof props.headingLevel === "number" && ![2, 3, 4].includes(props.headingLevel)) {
      findings.push({ severity: "error", rule: "empty-heading-level",
        message: "Empty headingLevel must be 2, 3 or 4 so the title fits the page outline.",
        fix: "Use headingLevel={2} at page level, 3/4 inside sections." });
    }
  }
  if (component.name === "item") {
    checked.push("item-title", "item-group", "item-interactive", "item-selected");
    if (!anyProp("title", "children") && !has(snippet, /ItemTitle/)) {
      findings.push({ severity: "error", rule: "item-title",
        message: "Item has no title; the title text names the row (and its link/button).",
        fix: 'Pass title="Steadyblocks" or compose <ItemTitle> inside the Item.' });
    }
    if (has(snippet, /<Item[\s>]/) && !has(snippet, /ItemGroup/)) {
      findings.push({ severity: "warning", rule: "item-group",
        message: "Item outside ItemGroup loses list semantics (count/position).",
        fix: 'Wrap rows in <ItemGroup label="Projects"> so they render as a real list.' });
    }
    if ((anyProp("href") && (anyProp("onClick", "onPress") || has(snippet, /<Item[^>]*(onClick|@click|onPress)/)))
      || has(snippet, /<Item[^>]*href\s*=[^>]*>\s*<(button|Button)\b/)) {
      findings.push({ severity: "error", rule: "item-interactive",
        message: "Item mixes link and button behaviour; nested interactives break keyboard and screen-reader models.",
        fix: "Use href for navigation OR onClick/@click/onPress for an action; secondary actions go in ItemActions, outside the main control." });
    }
    if (has(snippet, /selected/) && has(snippet, /className\s*=\s*["'][^"']*(bg-|text-(green|red|blue))/) && !has(snippet, /Selected/)) {
      findings.push({ severity: "warning", rule: "item-selected",
        message: "Selected item may rely on colour alone; selection needs the text/state cue.",
        fix: "Use the selected prop (renders the Selected cue + aria-current/aria-pressed) instead of colour classes." });
    }
  }
  if (component.name === "marker") {
    checked.push("marker-label", "marker-variant", "marker-interactive");
    if (!anyProp("label", "children") && !has(snippet, /<Marker[^>]*>\s*[A-Za-z0-9]/)) {
      findings.push({ severity: "error", rule: "marker-label",
        message: "Marker has no label text; status must never be a colour-only dot.",
        fix: 'Pass label="Saved" / label="3 errors" naming the state in words.' });
    }
    if (typeof props.variant === "string"
      && !["default", "info", "success", "warning", "danger"].includes(props.variant)) {
      findings.push({ severity: "error", rule: "marker-variant",
        message: "Marker variant must be default, info, success, warning or danger.",
        fix: 'Use variant="success" with label text; the variant only tints.' });
    }
    if (has(snippet, /<Marker[^>]*(onClick|@click|onPress)/) || prop("onClick") || prop("onPress")) {
      findings.push({ severity: "error", rule: "marker-interactive",
        message: "Marker is not interactive; it only labels state inline.",
        fix: "Use Button/Badge patterns for actions; keep Marker as plain text." });
    }
  }
  if (component.name === "direction") {
    checked.push("direction-dir", "direction-lang", "direction-native-force");
    const dir = typeof props.dir === "string" ? props.dir
      : snippet.match(/\bdir\s*=\s*["']([a-z]+)["']/)?.[1];
    if (dir && !["ltr", "rtl"].includes(dir)) {
      findings.push({ severity: "error", rule: "direction-dir",
        message: `Direction dir must be "ltr" or "rtl", got "${dir}".`,
        fix: 'Use dir="rtl" for right-to-left locales, dir="ltr" otherwise.' });
    }
    if (dir === "rtl" && !anyProp("lang") && !has(snippet, /\blang\s*=/)) {
      findings.push({ severity: "warning", rule: "direction-lang",
        message: "rtl subtree without lang; screen readers need the language for voice/pronunciation.",
        fix: 'Pair dir="rtl" with lang="ar" (or the actual locale) on the same subtree.' });
    }
    if (has(snippet, /forceRTL|allowRTL/)) {
      findings.push({ severity: "warning", rule: "direction-native-force",
        message: "I18nManager.forceRTL/allowRTL flips the whole app and needs a reload; DirectionProvider deliberately never calls it.",
        fix: "Set forceRTL once in app startup if the app is rtl-first; let DirectionProvider reflect I18nManager.isRTL for subtrees." });
    }
  }
  if (component.name === "toast") {
    checked.push("toast-title", "toast-variant", "toast-duration", "toast-dismiss-label", "toast-queue");
    if (!anyProp("title")) {
      findings.push({ severity: "error", rule: "toast-title",
        message: "Toast has no title; the title text is the live-region announcement.",
        fix: 'Pass title="Project saved" naming what happened; description adds detail.' });
    }
    if (typeof props.variant === "string"
      && !["info", "success", "warning", "danger"].includes(props.variant)) {
      findings.push({ severity: "error", rule: "toast-variant",
        message: "Toast variant must be info, success, warning or danger.",
        fix: "info/success announce politely; warning/danger assertively — reserve assertive for interruptions." });
    }
    if (typeof props.duration === "number" && props.duration > 0 && props.duration < 1000) {
      findings.push({ severity: "warning", rule: "toast-duration",
        message: "Toast duration under 1000ms is clamped; too-short toasts are missed, especially with the pause-on-hover/focus contract.",
        fix: "Use the 5000ms default, longer for action toasts, or duration 0 (persistent) when the user must act." });
    }
    if (has(snippet, /dismissLabel\s*=\s*["'](x|close|dismiss)["']/i)) {
      findings.push({ severity: "error", rule: "toast-dismiss-label",
        message: "Dismiss label does not name the toast; with several toasts it is ambiguous.",
        fix: 'Drop dismissLabel (defaults to "Dismiss notification: <title>") or name the toast explicitly.' });
    }
    if (typeof props.maxToasts === "number" && props.maxToasts > 5) {
      findings.push({ severity: "warning", rule: "toast-queue",
        message: "maxToasts above 5 is clamped; more visible toasts flood the live region and the screen.",
        fix: "Keep maxToasts at 3 (default) and coalesce bursts into one summary toast; extras queue FIFO." });
    }
  }

  if (component.name === "calendar") {
    checked.push("calendar-label", "calendar-value", "calendar-range", "calendar-week-start");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "warning", rule: "calendar-label",
        message: "Calendar uses the default label; several pickers on one page need distinct labels.",
        fix: 'Pass label="Choose a delivery date" naming what is being picked.' });
    }
    const value = typeof props.value === "string" ? props.value
      : typeof props.modelValue === "string" ? props.modelValue : undefined;
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      findings.push({ severity: "error", rule: "calendar-value",
        message: "Calendar value must be an ISO yyyy-mm-dd date string, not a timestamp or locale format.",
        fix: 'Use value="2026-12-21" (a calendar day, no timezone).' });
    }
    if (typeof props.min === "string" && typeof props.max === "string" && props.min > props.max) {
      findings.push({ severity: "error", rule: "calendar-range",
        message: "Calendar min is after max; every date would be disabled.",
        fix: "Swap min/max so min <= max (ISO strings compare in date order)." });
    }
    if (typeof props.weekStartsOn === "number" && ![0, 1].includes(props.weekStartsOn)) {
      findings.push({ severity: "error", rule: "calendar-week-start",
        message: "weekStartsOn must be 0 (Sunday) or 1 (Monday).",
        fix: "Use weekStartsOn={1} (default) or {0} to match the locale." });
    }
  }
  if (component.name === "carousel") {
    checked.push("carousel-label", "carousel-items", "carousel-autoplay", "carousel-essential");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "carousel-label",
        message: "Carousel has no label; the region needs a name for the slide set.",
        fix: 'Pass label="Featured projects" naming the set.' });
    }
    if (!anyProp("items")) {
      findings.push({ severity: "error", rule: "carousel-items",
        message: "Carousel has no items; slides render from item data.",
        fix: 'Pass items={[{ id: "a", title: "Alpha", description: "..." }]}.' });
    }
    if (typeof props.autoPlay === "number" && props.autoPlay > 0 && props.autoPlay < 3000) {
      findings.push({ severity: "warning", rule: "carousel-autoplay",
        message: "autoPlay under 3000ms is clamped; fast rotation cannot be read and fights the pause contract.",
        fix: "Use autoPlay={5000} or leave autoplay off (default)." });
    }
    if (Array.isArray(props.items) && props.items.length > 8) {
      findings.push({ severity: "warning", rule: "carousel-essential",
        message: "More than 8 slides; hidden slides are not read until shown, so long sets hide content.",
        fix: "Trim the set or use Item/Table for the full list; keep essential content outside the carousel." });
    }
  }
  if (component.name === "combobox") {
    checked.push("combobox-label", "combobox-options", "combobox-placeholder", "combobox-empty");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "combobox-label",
        message: "Combobox has no visible label; the placeholder is not a label.",
        fix: 'Pass label="Framework" naming what is being chosen.' });
    }
    if (!anyProp("options")) {
      findings.push({ severity: "error", rule: "combobox-options",
        message: "Combobox has no options to filter.",
        fix: 'Pass options={[{ value: "react", label: "React" }]} with stable values.' });
    }
    if (typeof props.placeholder === "string" && typeof props.label === "string"
      && props.placeholder === props.label) {
      findings.push({ severity: "warning", rule: "combobox-placeholder",
        message: "Placeholder repeats the label; it should prompt the search instead.",
        fix: 'Keep label="Framework" and placeholder="Type to search".' });
    }
    if (!anyProp("emptyText")) {
      findings.push({ severity: "warning", rule: "combobox-empty",
        message: "Combobox uses the default no-match text; name the empty state for this list.",
        fix: 'Pass emptyText="No frameworks match" so the empty listbox speaks clearly.' });
    }
  }
  if (component.name === "command") {
    checked.push("command-title", "command-items", "command-trigger", "command-destructive");
    if (!anyProp("title", "label", "aria-label")) {
      findings.push({ severity: "error", rule: "command-title",
        message: "Command palette has no title; the dialog needs a name.",
        fix: 'Pass title="Command palette" (or the app-specific name).' });
    }
    if (!anyProp("items")) {
      findings.push({ severity: "error", rule: "command-items",
        message: "Command palette has no items.",
        fix: 'Pass items={[{ id: "new", label: "Create project", group: "Actions" }]}.' });
    }
    if (!anyProp("triggerLabel", "open", "defaultOpen") && !has(snippet, /triggerLabel|v-model:open|open\s*=/)) {
      findings.push({ severity: "warning", rule: "command-trigger",
        message: "No triggerLabel and no controlled open state; the palette can never be opened.",
        fix: 'Pass triggerLabel="Open command palette" or control open/onOpenChange (v-model:open).' });
    }
    if (Array.isArray(props.items)) {
      const vague = props.items.filter((item) => {
        const label = (item as Record<string, unknown>)?.label;
        return typeof label === "string" && /^(delete|remove|ok|yes)$/i.test(label.trim());
      });
      if (vague.length) {
        findings.push({ severity: "warning", rule: "command-destructive",
          message: "A command label is a bare destructive verb; it does not name what will be affected.",
          fix: 'Name the outcome: "Delete project" / "Remove member", not "Delete".' });
      }
    }
  }
  if (component.name === "resizable") {
    checked.push("resizable-label", "resizable-panels", "resizable-direction", "resizable-min");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "resizable-label",
        message: "Resizable group has no label; the group and its separators need names.",
        fix: 'Pass label="Editor layout" and a label per panel.' });
    }
    if (!anyProp("panels")) {
      findings.push({ severity: "error", rule: "resizable-panels",
        message: "Resizable has no panels data.",
        fix: 'Pass panels={[{ id: "side", label: "Sidebar", defaultSize: 30, minSize: 15 }, { id: "main", label: "Editor" }]}.' });
    }
    if (typeof props.direction === "string"
      && !["horizontal", "vertical"].includes(props.direction)) {
      findings.push({ severity: "error", rule: "resizable-direction",
        message: "Resizable direction must be horizontal or vertical.",
        fix: 'Use direction="horizontal" (side-by-side) or "vertical" (stacked).' });
    }
    if (Array.isArray(props.panels)) {
      const cramped = props.panels.filter((panel) => {
        const min = (panel as Record<string, unknown>)?.minSize;
        return typeof min === "number" && min < 10;
      });
      if (cramped.length) {
        findings.push({ severity: "warning", rule: "resizable-min",
          message: "A panel minSize under 10 percent can crush its content out of reach.",
          fix: "Raise minSize so panel content stays usable at the smallest size." });
      }
    }
  }


  if (component.name === "chart") {
    checked.push("chart-title", "chart-data", "chart-unit", "chart-type");
    if (!anyProp("title", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "chart-title",
        message: "Chart has no title; the figure needs a name and the table a caption.",
        fix: 'Pass title="Signups by week" naming what is plotted.' });
    }
    if (!anyProp("data")) {
      findings.push({ severity: "error", rule: "chart-data",
        message: "Chart has no data; bars and the data table render from data points.",
        fix: 'Pass data={[{ label: "Week 1", value: 42 }]} with finite numbers.' });
    }
    if (Array.isArray(props.data) && props.data.some((d) => {
      const v = (d as Record<string, unknown>)?.value;
      return typeof v !== "number" || !Number.isFinite(v);
    })) {
      findings.push({ severity: "error", rule: "chart-data",
        message: "A chart value is not a finite number; bar scaling and the summary would lie.",
        fix: "Use plain finite numbers for every value; format with unit, not strings." });
    }
    if (!anyProp("unit")) {
      findings.push({ severity: "warning", rule: "chart-unit",
        message: "Chart has no unit; values in the table/summary carry no measure.",
        fix: 'Pass unit="signups" (or the measure) so numbers read with meaning.' });
    }
    if (typeof props.type === "string" && !["bar", "column"].includes(props.type)) {
      findings.push({ severity: "error", rule: "chart-type",
        message: "Chart type must be bar or column.",
        fix: 'Use type="bar" (horizontal, default) or type="column".' });
    }
  }
  if (component.name === "code-block") {
    checked.push("code-block-code", "code-block-language", "code-block-secrets");
    if (!anyProp("code")) {
      findings.push({ severity: "error", rule: "code-block-code",
        message: "CodeBlock has no code string to render or copy.",
        fix: 'Pass code={"const total = price * qty;"} as the exact string.' });
    }
    if (!anyProp("language")) {
      findings.push({ severity: "warning", rule: "code-block-language",
        message: "CodeBlock language defaults to plain text; the header should name the syntax.",
        fix: 'Pass language="tsx" (or the actual language) for the header label.' });
    }
    if (typeof props.code === "string"
      && /(api[_-]?key|secret|password)\s*[:=]\s*["'][^"']{8,}["']/i.test(props.code)) {
      findings.push({ severity: "warning", rule: "code-block-secrets",
        message: "Code sample looks like it contains a real secret; the copy button spreads it.",
        fix: "Replace secrets with placeholders (process.env.… / <your-key>) in samples." });
    }
  }
  if (component.name === "data-table") {
    checked.push("data-table-label", "data-table-columns", "data-table-rows", "data-table-page-size");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "data-table-label",
        message: "DataTable has no label; the table caption names what the rows are.",
        fix: 'Pass label="Projects" naming the dataset.' });
    }
    if (!anyProp("columns")) {
      findings.push({ severity: "error", rule: "data-table-columns",
        message: "DataTable has no columns; headers and cell keys come from column data.",
        fix: 'Pass columns={[{ key: "name", label: "Name", sortable: true }]}.' });
    }
    if (!anyProp("rows")) {
      findings.push({ severity: "error", rule: "data-table-rows",
        message: "DataTable has no rows data.",
        fix: 'Pass rows={[{ id: "a", cells: { name: "Alpha" } }]} with stable ids.' });
    }
    if (typeof props.pageSize === "number" && props.pageSize < 5) {
      findings.push({ severity: "warning", rule: "data-table-page-size",
        message: "pageSize under 5 makes pagination churn; rows hide behind constant paging.",
        fix: "Use pageSize 10-50, or omit pagination for short tables." });
    }
  }
  if (component.name === "date-picker") {
    checked.push("date-picker-label", "date-picker-value", "date-picker-range");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "date-picker-label",
        message: "DatePicker has no visible label; the native input needs its name.",
        fix: 'Pass label="Delivery date" naming what is being picked.' });
    }
    const value = typeof props.value === "string" ? props.value
      : typeof props.modelValue === "string" ? props.modelValue : undefined;
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      findings.push({ severity: "error", rule: "date-picker-value",
        message: "DatePicker value must be an ISO yyyy-mm-dd date string.",
        fix: 'Use value="2026-12-21" (a calendar day, no timezone).' });
    }
    if (typeof props.min === "string" && typeof props.max === "string" && props.min > props.max) {
      findings.push({ severity: "error", rule: "date-picker-range",
        message: "DatePicker min is after max; every date would be invalid.",
        fix: "Swap min/max so min <= max (ISO strings compare in date order)." });
    }
  }
  if (component.name === "questionnaire") {
    checked.push("questionnaire-title", "questionnaire-questions", "questionnaire-options", "questionnaire-submit");
    if (!anyProp("title", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "questionnaire-title",
        message: "Questionnaire has no title; the form and progressbar need a name.",
        fix: 'Pass title="Onboarding questions" naming the set.' });
    }
    if (!anyProp("questions")) {
      findings.push({ severity: "error", rule: "questionnaire-questions",
        message: "Questionnaire has no questions data.",
        fix: 'Pass questions={[{ id: "role", label: "Your role?", type: "single", options: [...] }]}.' });
    }
    if (Array.isArray(props.questions) && props.questions.some((q) => {
      const question = q as Record<string, unknown>;
      return question?.type !== "text"
        && (!Array.isArray(question?.options) || question.options.length < 2);
    })) {
      findings.push({ severity: "error", rule: "questionnaire-options",
        message: "A single/multiple question has fewer than two options; there is nothing to choose.",
        fix: "Give every single/multiple question at least two labelled options." });
    }
    if (!anyProp("onSubmit") && !has(snippet, /@submit|onSubmit/)) {
      findings.push({ severity: "warning", rule: "questionnaire-submit",
        message: "No onSubmit/@submit handler; final answers go nowhere.",
        fix: "Handle onSubmit (Vue @submit) to receive the answers record." });
    }
  }
  if (component.name === "sidebar") {
    checked.push("sidebar-label", "sidebar-groups", "sidebar-current");
    if (!anyProp("label", "aria-label", "accessibilityLabel")) {
      findings.push({ severity: "error", rule: "sidebar-label",
        message: "Sidebar has no label; the nav landmark needs a name distinct from other navs.",
        fix: 'Pass label="Primary" naming this navigation.' });
    }
    if (!anyProp("groups")) {
      findings.push({ severity: "error", rule: "sidebar-groups",
        message: "Sidebar has no groups data; items render from groups.",
        fix: 'Pass groups={[{ id: "main", items: [{ id: "home", label: "Home", href: "/" }] }]}.' });
    }
    if (Array.isArray(props.groups)) {
      const currents = props.groups.flatMap((g) => {
        const items = (g as Record<string, unknown>)?.items;
        return Array.isArray(items) ? items : [];
      }).filter((item) => (item as Record<string, unknown>)?.current);
      if (currents.length > 1) {
        findings.push({ severity: "error", rule: "sidebar-current",
          message: "More than one sidebar item is current; aria-current=page must be unique.",
          fix: "Mark only the item matching the current route as current." });
      }
    }
  }

  return {
    component: component.name,
    framework: framework ?? null,
    ok: !findings.some((f) => f.severity === "error"),
    findings,
    checkedRules: checked,
    specRules: specs[component.name]?.agentRules ?? [],
    note: "Static snippet/config check against the core spec rules — not a full accessibility audit. Still test with keyboard, axe, and VoiceOver/TalkBack on device.",
  };
}

/* ------------------------------------------------------------------ */
/* Honest not-yet tools                                                */
/* ------------------------------------------------------------------ */

export function migrationPlanTool(args: Args = {}) {
  return {
    status: "not_yet_implemented",
    from: str(args, "from") ?? null,
    message:
      "Steadyblocks has no migration engine yet (no shadcn/Tailwind codemods, no `steadyblocks migrate`). " +
      "This result describes what exists today and the planned phases — do not present it as an automated migration.",
    existsToday: {
      components: componentNames(),
      adapters: [...adapterFrameworks],
      cli: registryData.tooling.cli.commands.map((c) => `steadyblocks ${c}`),
      tokens: `${palettes.length} palettes x light/dark semantic tokens (@steadyblocks/tokens)`,
      registry: "registry/registry.json",
    },
    plannedPhases: [
      "1. Tokens first: map existing CSS variables/Tailwind theme to --sb-* semantic tokens (reversible).",
      "2. Primitives: swap Button/Input/Dialog/Card usages to the framework adapter, one component at a time.",
      "3. Blocks: composite patterns once primitives are in place.",
    ],
    manualPathToday:
      "Adopt tokens first (import @steadyblocks/tokens/tokens.css, set data-sb-palette/data-sb-mode), then replace primitives with `steadyblocks add <component>` plans, keeping ARIA/keyboard contracts from get_component.",
  };
}

export function upgradeDiffTool(args: Args = {}) {
  return {
    status: "not_yet_implemented",
    fromVersion: str(args, "fromVersion") ?? str(args, "from") ?? null,
    toVersion: str(args, "toVersion") ?? str(args, "to") ?? null,
    currentVersion: version,
    message:
      `No automated version diff yet (registry v${version}). Read the target version in CHANGELOG.md and the migration guide on steadyblocks.dev; ` +
      "upgrade_diff will compare registry/component contracts between two published versions in a later release.",
    existsToday: {
      registry: "registry/registry.json (components, implementations, themes, tooling)",
      components: componentNames(),
      adapters: [...adapterFrameworks],
    },
  };
}

/* ------------------------------------------------------------------ */

export const toolDefinitions: Array<{
  name: ToolName;
  description: string;
  inputSchema: Record<string, unknown>;
}> = [
  {
    name: "detect_framework",
    description:
      "Detect the consumer framework from package.json dependencies (react-native/expo wins over react). Call this before suggesting any Steadyblocks import.",
    inputSchema: {
      type: "object",
      properties: {
        packageJson: { type: "object", description: "Parsed package.json object" },
        dependencies: { description: "Dependency map or list of dependency names" },
        files: { type: "array", items: { type: "string" }, description: "Project root file names (lockfile detection)" },
      },
    },
  },
  {
    name: "list_components",
    description: "List Steadyblocks components with per-framework availability (all 67 in react, vue and react-native).",
    inputSchema: {
      type: "object",
      properties: { framework: { type: "string", enum: [...adapterFrameworks] } },
    },
  },
  {
    name: "get_component",
    description: "Get a component's core spec (states, ARIA, keyboard, agent rules) and, with framework, its exact import/CSS/install lines.",
    inputSchema: {
      type: "object",
      required: ["name"],
      properties: {
        name: { type: "string", enum: componentNames() },
        framework: { type: "string", enum: [...adapterFrameworks] },
      },
    },
  },
  {
    name: "get_tokens",
    description: "Get semantic token values, CSS variables and scales for a palette/mode (4 curated palettes, 12 deprecated/alias still accepted; light/dark/system; comfort axes included). Or pass customTheme {name, base, light, dark, status} to validate a bring-your-own palette and get AA receipts plus CSS/DTCG/RN exports.",
    inputSchema: {
      type: "object",
      properties: {
        palette: { type: "string", enum: palettes },
        mode: { type: "string", enum: ["light", "dark", "system"] },
        customTheme: { type: "object", description: "Bring-your-own palette: {name?, base?, light?, dark?, status?} partial token maps of #rgb/#rrggbb" },
      },
    },
  },
  {
    name: "install_component",
    description:
      "Return an install plan (exact install command, import line, CSS/provider setup) for a component in a framework. Plan only — executes nothing.",
    inputSchema: {
      type: "object",
      required: ["component"],
      properties: {
        component: { type: "string", enum: componentNames() },
        framework: { type: "string", enum: [...adapterFrameworks] },
        packageJson: { type: "object" },
        dependencies: {},
        packageManager: { type: "string", enum: ["pnpm", "npm", "yarn", "bun"] },
        files: { type: "array", items: { type: "string" } },
        palette: { type: "string", enum: palettes },
        mode: { type: "string", enum: ["light", "dark", "system"] },
      },
    },
  },
  {
    name: "check_accessibility",
    description:
      "Statically check a component usage snippet or prop config against the core spec accessibility rules (label, aria, focus, tokens). Not a full audit.",
    inputSchema: {
      type: "object",
      required: ["component"],
      properties: {
        component: { type: "string", enum: componentNames() },
        snippet: { type: "string", description: "Usage code to check" },
        config: { type: "object", description: "Prop map, or { props: {...} }" },
        framework: { type: "string", enum: [...adapterFrameworks] },
      },
    },
  },
  {
    name: "migration_plan",
    description: "Migration from shadcn/Tailwind. NOT implemented yet — returns a structured not-yet result with what exists and planned phases.",
    inputSchema: { type: "object", properties: { from: { type: "string" } } },
  },
  {
    name: "upgrade_diff",
    description: "Diff Steadyblocks versions. NOT implemented yet (only one released version so far) — returns a structured not-yet result.",
    inputSchema: {
      type: "object",
      properties: { fromVersion: { type: "string" }, toVersion: { type: "string" } },
    },
  },
];

const handlers: Record<ToolName, (args: Args) => unknown> = {
  detect_framework: detectFrameworkTool,
  list_components: listComponentsTool,
  get_component: getComponentTool,
  get_tokens: getTokensTool,
  install_component: installComponentTool,
  check_accessibility: checkAccessibilityTool,
  migration_plan: migrationPlanTool,
  upgrade_diff: upgradeDiffTool,
};

export function callTool(name: string, args: Args = {}): unknown {
  const handler = handlers[name as ToolName];
  if (!handler) {
    throw new SteadyblocksError(
      "unknown_tool",
      `Unknown tool "${name}". Tools: ${tools.join(", ")}.`,
    );
  }
  return handler(args ?? {});
}
