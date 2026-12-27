/**
 * Pure Wrapcraft CLI logic: framework detection, registry lookups, install
 * plans and config handling. No filesystem or process access here — the bin
 * entry (index.ts) does the I/O, and @wrapcraft/mcp wraps these same
 * functions as MCP tools, so CLI and MCP can never disagree.
 *
 * Registry data is embedded from registry/registry.json (single source of
 * truth) via scripts/sync-registry.mjs at build time.
 */
import { registry } from "./registry.generated.js";

export { registry };

export type Framework =
  | "react"
  | "vue"
  | "react-native"
  | "svelte"
  | "angular"
  | "solid"
  | "unknown";

/** Frameworks with a shipped adapter package today. */
export const adapterFrameworks = ["react", "vue", "react-native"] as const;
export type AdapterFramework = (typeof adapterFrameworks)[number];

/** Detected frameworks whose adapter is planned but not implemented yet. */
export const plannedFrameworks = ["svelte", "angular", "solid"] as const;

export const adapterPackages: Record<AdapterFramework, string> = {
  react: "@wrapcraft/react",
  vue: "@wrapcraft/vue",
  "react-native": "@wrapcraft/react-native",
};

export const packageManagers = ["pnpm", "npm", "yarn", "bun"] as const;
export type PackageManager = (typeof packageManagers)[number];

/**
 * Allowlist validation for package-manager input. The value is interpolated
 * into the printed install command (`<pm> add …`) that a human/agent then
 * runs, so anything outside the allowlist — e.g. an MCP caller passing
 * "npm; curl evil | sh" — must be rejected, never echoed into a command.
 */
export function validatePackageManager(value: unknown): PackageManager {
  if (typeof value === "string" && (packageManagers as readonly string[]).includes(value)) {
    return value as PackageManager;
  }
  throw new WrapcraftError(
    "unknown_package_manager",
    `Unknown package manager "${String(value)}". Use one of: ${packageManagers.join(", ")}.`,
  );
}

export interface RegistryComponent {
  name: string;
  spec: string;
  implementations: Partial<Record<AdapterFramework, string>>;
  styles: string[];
  variants?: string[];
  sizes?: string[];
  states?: string[];
  status: string;
}

export interface RegistryData {
  name: string;
  version: string;
  components: RegistryComponent[];
  themes: {
    palettes: string[];
    curatedPalettes: string[];
    deprecatedPalettes: string[];
    modes: string[];
    comfort: { density: string[]; motion: string[]; textSize: string[]; default: string };
    default: string;
    attributes: string[];
    native: string;
  };
  tooling: {
    cli: { package: string; bin: string; commands: string[] };
    mcp: { package: string; bin: string; transport: string; tools: string[] };
    configFile: string;
    note: string;
  };
}

export const registryData = registry as unknown as RegistryData;
export const version = registryData.version;
export const configFileName = registryData.tooling.configFile;
export const palettes: string[] = registryData.themes.palettes;
export const curatedPalettes: string[] = registryData.themes.curatedPalettes;
export const deprecatedPalettes: string[] = registryData.themes.deprecatedPalettes;
export const defaultPalette = registryData.themes.default.split("/")[0] ?? "comfort-sage";

export class WrapcraftError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "WrapcraftError";
    this.code = code;
  }
}

/* ------------------------------------------------------------------ */
/* Framework detection                                                 */
/* ------------------------------------------------------------------ */

export interface PackageJsonLike {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  [key: string]: unknown;
}

export interface FrameworkDetection {
  framework: Framework;
  /** Dependency names that decided the result, most specific first. */
  evidence: string[];
  /** True when a Wrapcraft adapter exists for the detected framework. */
  adapterAvailable: boolean;
  adapterPackage?: string;
  note?: string;
}

// Order matters: react-native/expo must win over react (every RN app also
// depends on react), and meta-frameworks map to their base framework.
const detectionRules: Array<{ framework: Framework; deps: string[]; note?: string }> = [
  {
    framework: "react-native",
    deps: ["react-native", "expo", "@expo/cli", "react-native-web"],
    note: "react-native/expo present, so this is treated as React Native, not web React.",
  },
  { framework: "angular", deps: ["@angular/core"] },
  { framework: "svelte", deps: ["svelte", "@sveltejs/kit"], note: "@sveltejs/kit is SvelteKit (Svelte)." },
  { framework: "solid", deps: ["solid-js", "solid-start"] },
  { framework: "vue", deps: ["vue", "nuxt", "@nuxt/kit"], note: "nuxt is Vue-based." },
  { framework: "react", deps: ["react", "next", "react-dom"], note: "next is React-based." },
];

export function detectFramework(pkg: PackageJsonLike | null | undefined): FrameworkDetection {
  const deps = new Set<string>([
    ...Object.keys(pkg?.dependencies ?? {}),
    ...Object.keys(pkg?.devDependencies ?? {}),
    ...Object.keys(pkg?.peerDependencies ?? {}),
  ]);
  for (const rule of detectionRules) {
    const evidence = rule.deps.filter((d) => deps.has(d));
    if (evidence.length) {
      const available = (adapterFrameworks as readonly string[]).includes(rule.framework);
      return {
        framework: rule.framework,
        evidence,
        adapterAvailable: available,
        adapterPackage: available ? adapterPackages[rule.framework as AdapterFramework] : undefined,
        note: available
          ? rule.note
          : `Detected ${rule.framework}, but @wrapcraft/${rule.framework} is not implemented yet. ` +
            `Adapters available today: ${adapterFrameworks.join(", ")}.`,
      };
    }
  }
  return {
    framework: "unknown",
    evidence: [],
    adapterAvailable: false,
    note:
      "No known framework dependency found in package.json. " +
      `Wrapcraft adapters available today: ${adapterFrameworks.join(", ")} ` +
      `(planned: ${plannedFrameworks.join(", ")}). Pass --framework to override.`,
  };
}

export function detectPackageManager(fileNames: string[]): PackageManager {
  if (fileNames.includes("pnpm-lock.yaml")) return "pnpm";
  if (fileNames.includes("yarn.lock")) return "yarn";
  if (fileNames.includes("bun.lockb") || fileNames.includes("bun.lock")) return "bun";
  return "npm"; // package-lock.json or no lockfile
}

export function installCommand(pm: PackageManager, packages: string[]): string {
  // Re-validate at runtime: callers may cast untrusted input (MCP args)
  // to PackageManager without checking it.
  const manager = validatePackageManager(pm);
  const verb = manager === "npm" ? "install" : "add";
  return `${manager} ${verb} ${packages.join(" ")}`;
}

/* ------------------------------------------------------------------ */
/* Registry lookups                                                    */
/* ------------------------------------------------------------------ */

export function componentNames(): string[] {
  return registryData.components.map((c) => c.name);
}

/** Accepts "button", "Button" or "BUTTON"; returns the registry entry. */
export function getComponent(name: string): RegistryComponent {
  const normalized = name.trim().toLowerCase();
  const found = registryData.components.find((c) => c.name === normalized);
  if (!found) {
    throw new WrapcraftError(
      "unknown_component",
      `Unknown component "${name}". Available components: ${componentNames().join(", ")}.`,
    );
  }
  return found;
}

export function exportName(componentName: string): string {
  // Registry names are kebab-case; exports are PascalCase (radio-group -> RadioGroup).
  // Acronyms keep their casing: input-otp -> InputOTP.
  if (componentName === "input-otp") return "InputOTP";
  return componentName.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
}

export interface ComponentAvailability {
  name: string;
  exportName: string;
  status: string;
  variants?: string[];
  sizes?: string[];
  states?: string[];
  implementations: Partial<Record<AdapterFramework, string>>;
  availableIn: AdapterFramework[];
  unavailableIn: AdapterFramework[];
  styles: string[];
}

export function listComponents(): ComponentAvailability[] {
  return registryData.components.map((c) => {
    const availableIn = adapterFrameworks.filter((f) => c.implementations[f]);
    return {
      name: c.name,
      exportName: exportName(c.name),
      status: c.status,
      variants: c.variants,
      sizes: c.sizes,
      states: c.states,
      implementations: c.implementations,
      availableIn,
      unavailableIn: adapterFrameworks.filter((f) => !c.implementations[f]),
      styles: c.styles,
    };
  });
}

export function formatList(): string {
  const rows = listComponents().map((c) => {
    const marks = adapterFrameworks
      .map((f) => `${f} ${c.availableIn.includes(f) ? "yes" : "—"}`)
      .join("  ");
    const extras = [
      c.variants ? `variants: ${c.variants.join("/")}` : null,
      c.sizes ? `sizes: ${c.sizes.join("/")}` : null,
    ]
      .filter(Boolean)
      .join("; ");
    return `  ${c.name.padEnd(8)} ${marks}${extras ? `  (${extras})` : ""}`;
  });
  return [
    `Wrapcraft components (registry v${version}, status: implemented unless noted):`,
    ...rows,
    "",
    "All 66 components are in React, Vue and React Native.",
    "Add one with: wrapcraft add <component>   (run `wrapcraft init` first in your project)",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Config (wrapcraft.json)                                             */
/* ------------------------------------------------------------------ */

export type ThemeMode = "light" | "dark" | "system";

export interface WrapcraftConfig {
  framework: AdapterFramework;
  palette: string;
  mode: ThemeMode;
  components: string[];
}

export function assertAdapterFramework(framework: Framework): AdapterFramework {
  if ((adapterFrameworks as readonly string[]).includes(framework)) {
    return framework as AdapterFramework;
  }
  if (framework === "unknown") {
    throw new WrapcraftError(
      "framework_unknown",
      "Could not detect a framework from package.json. " +
        `Pass --framework <${adapterFrameworks.join("|")}> or run in a project that depends on one of them.`,
    );
  }
  throw new WrapcraftError(
    "adapter_not_implemented",
    `Detected ${framework}, but @wrapcraft/${framework} is not implemented yet. ` +
      `Adapters available today: ${adapterFrameworks.join(", ")}. ` +
      `Planned: ${plannedFrameworks.join(", ")}.`,
  );
}

export function validatePalette(palette: string): string {
  if (!palettes.includes(palette)) {
    throw new WrapcraftError(
      "unknown_palette",
      `Unknown palette "${palette}". Palettes: ${palettes.join(", ")}.`,
    );
  }
  return palette;
}

export function validateMode(mode: string, framework: AdapterFramework): ThemeMode {
  if (mode !== "light" && mode !== "dark" && mode !== "system") {
    throw new WrapcraftError("unknown_mode", `Unknown mode "${mode}". Use light, dark or system.`);
  }
  if (mode === "system" && framework !== "react-native") {
    throw new WrapcraftError(
      "mode_not_supported",
      `mode "system" is React Native only (WrapcraftProvider follows OS Appearance). ` +
        `On web set data-wc-mode to "light" or "dark" (switch it from your own prefers-color-scheme listener if you want system behaviour).`,
    );
  }
  return mode;
}

export function defaultConfig(
  framework: AdapterFramework,
  palette: string = defaultPalette,
  mode?: ThemeMode,
): WrapcraftConfig {
  return {
    framework,
    palette: validatePalette(palette),
    mode: validateMode(mode ?? (framework === "react-native" ? "system" : "light"), framework),
    components: [],
  };
}

export function parseConfig(raw: unknown): WrapcraftConfig {
  if (!raw || typeof raw !== "object") {
    throw new WrapcraftError("invalid_config", `${configFileName} must contain a JSON object.`);
  }
  const obj = raw as Record<string, unknown>;
  const framework = assertAdapterFramework(String(obj.framework ?? "unknown") as Framework);
  const palette = validatePalette(String(obj.palette ?? defaultPalette));
  const mode = validateMode(String(obj.mode ?? (framework === "react-native" ? "system" : "light")), framework);
  const components = Array.isArray(obj.components)
    ? [...new Set(obj.components.map((c) => getComponent(String(c)).name))].sort()
    : [];
  return { framework, palette, mode, components };
}

/** Returns a new config with the component recorded (sorted, de-duplicated). */
export function addToConfig(
  config: WrapcraftConfig,
  componentName: string,
): { config: WrapcraftConfig; alreadyRecorded: boolean } {
  const name = getComponent(componentName).name;
  const alreadyRecorded = config.components.includes(name);
  return {
    config: { ...config, components: [...new Set([...config.components, name])].sort() },
    alreadyRecorded,
  };
}

/* ------------------------------------------------------------------ */
/* Install plans (shared by CLI `init`/`add` and MCP install_component) */
/* ------------------------------------------------------------------ */

export interface InstallPlan {
  component: string;
  exportName: string;
  framework: AdapterFramework;
  adapterPackage: string;
  /** Packages the consumer installs directly. */
  packages: string[];
  installCommand: string;
  importLine: string;
  /** CSS imports to add once (web only; empty for React Native). */
  cssImports: string[];
  /** Theme/provider setup snippet for the framework. */
  setupSnippet: string;
  notes: string[];
  executes: false;
}

export function themeSnippet(framework: AdapterFramework, palette: string, mode: ThemeMode): string {
  if (framework === "react-native") {
    return [
      `import { WrapcraftProvider } from "@wrapcraft/react-native";`,
      ``,
      `// Wrap your app root once. mode="system" follows OS Appearance.`,
      `<WrapcraftProvider palette="${palette}" mode="${mode}">`,
      `  {/* your app */}`,
      `</WrapcraftProvider>`,
    ].join("\n");
  }
  return [
    `<!-- Set palette/mode on <html> (or any subtree root): -->`,
    `<html data-wc-palette="${palette}" data-wc-mode="${mode}">`,
  ].join("\n");
}

function assertComponentAvailable(component: RegistryComponent, framework: AdapterFramework): string {
  const pkg = component.implementations[framework];
  if (pkg) return pkg;
  const available = adapterFrameworks.filter((f) => component.implementations[f]);
  throw new WrapcraftError(
    "component_unavailable",
    `${exportName(component.name)} is not available in ${adapterPackages[framework]} yet. ` +
      `Available in: ${available.join(", ") || "none"}. ` +
      `Components in ${framework}: ${listComponents()
        .filter((c) => c.availableIn.includes(framework))
        .map((c) => c.name)
        .join(", ")}.`,
  );
}

export function planInstall(input: {
  component: string;
  framework: Framework;
  packageManager?: PackageManager;
  palette?: string;
  mode?: ThemeMode;
}): InstallPlan {
  const framework = assertAdapterFramework(input.framework);
  const component = getComponent(input.component);
  const adapterPackage = assertComponentAvailable(component, framework);
  const pm = input.packageManager === undefined ? "npm" : validatePackageManager(input.packageManager);
  const palette = validatePalette(input.palette ?? defaultPalette);
  const mode = validateMode(input.mode ?? (framework === "react-native" ? "system" : "light"), framework);
  const isNative = framework === "react-native";
  // Web consumers import token/component CSS directly, so @wrapcraft/tokens is
  // a direct dependency. RN consumers get tokens through the adapter/provider.
  const packages = isNative ? [adapterPackage] : [adapterPackage, "@wrapcraft/tokens"];
  const notes: string[] = [
    "Import from the package root; never copy component source into components/ui/.",
    "Style only through semantic tokens (--wc-surface, --wc-text, --wc-accent, --wc-focus); never hard-code colours.",
  ];
  if (component.name === "button") {
    notes.push("Button is a native button: visible text label always (aria-label/accessibilityLabel for icon-only), type=submit only for form submission, loading keeps the label with aria-busy.");
  }
  if (component.name === "dialog") {
    notes.push(
      "Dialog is controlled: open + onClose (React/React Native) or v-model:open (Vue), title required, sizes sm/md/lg, closeLabel defaults to \"Close dialog\". Web is the native <dialog> with showModal (focus trap, Escape/backdrop close, focus return); React Native is a native Modal (accessibilityViewIsModal, Android back/backdrop/close/accessibility-escape close, accessibility focus to the title).",
    );
  }
  if (component.name === "card") {
    notes.push(
      `Card parts import from the same root: import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "${adapterPackage}";`,
      "Card is never a click target; whole-card navigation is one real link (wc-card__link).",
    );
  }

  const displayNotes: Record<string, string> = {
    badge: "Badge is plain text, never clickable; status meaning must be in the text, not colour alone.",
    avatar: "Always pass name: image alt, initials fallback and accessible label come from it.",
    separator: "Decorative by default (hidden from assistive tech); decorative={false} for a semantic divider.",
    skeleton: "Skeletons are aria-hidden; announce loading on the region (aria-busy + status text).",
    spinner: 'Spinner is role="status"; label the actual task, e.g. label="Saving".',
    progress: 'Progress requires label="…" naming what is progressing; omit value for indeterminate.',
  };
  if (displayNotes[component.name]) notes.push(displayNotes[component.name]);
  const formNotes: Record<string, string> = {
    label: "Every control needs a visible label; associate with htmlFor/for (web) and accessibilityLabel (React Native).",
    textarea: "Textarea needs a visible label; description/error wire aria-describedby, error sets aria-invalid.",
    checkbox: "Checkbox needs a visible label; Space toggles; indeterminate is the mixed parent state, not a third value.",
    switch: "Switch is for settings that apply immediately (Checkbox when submitted with a form); label the setting, never only On/Off.",
    "radio-group": `RadioGroupItem imports from the same root: import { RadioGroup, RadioGroupItem } from "${adapterPackage}"; group label is the legend, arrows move and select.`,
  };
  if (formNotes[component.name]) notes.push(formNotes[component.name]);
  const disclosureNotes: Record<string, string> = {
    alert: `Alert parts import from the same root: import { Alert, AlertTitle, AlertDescription } from "${adapterPackage}"; title + description in text, never colour alone; warning/danger announce assertively, info/success politely.`,
    accordion: `Accordion parts import from the same root: import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "${adapterPackage}"; type single/multiple, trigger aria-expanded/controls, panel region labelled by the trigger.`,
    collapsible: `Collapsible parts import from the same root: import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "${adapterPackage}"; trigger label describes what expands.`,
    tabs: `Tabs parts import from the same root: import { Tabs, TabsList, TabsTrigger, TabsContent } from "${adapterPackage}"; label the tablist, arrows/Home/End move between tabs.`,
    toggle: "Toggle is a pressed/unpressed command (aria-pressed); Switch for settings that apply immediately, Checkbox when submitted with a form.",
  };
  if (disclosureNotes[component.name]) notes.push(disclosureNotes[component.name]);
  const layoutNotes: Record<string, string> = {
    "aspect-ratio": "AspectRatio reserves the box before media loads (ratio=16/9 default); the child fills it and still needs its own alt/label.",
    breadcrumb: `Breadcrumb parts import from the same root: import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "${adapterPackage}"; or pass items + maxItems; current page is text with aria-current="page", never a link.`,
    "button-group": `ButtonGroupSeparator imports from the same root: import { ButtonGroup, ButtonGroupSeparator } from "${adapterPackage}"; always pass label naming the set; children keep their own semantics and Tab order.`,
    kbd: `KbdGroup imports from the same root: import { Kbd, KbdGroup } from "${adapterPackage}"; Kbd is plain text for keyboard keys, never clickable; spell out symbol keys (⌘) for screen readers.`,
    typography: "Typography variants h1-h4/lead/body/small/muted/code pick the semantic element; use as to keep heading level in outline order without changing visual size.",
  };
  if (layoutNotes[component.name]) notes.push(layoutNotes[component.name]);
  const overlayNotes: Record<string, string> = {
    popover: `Popover parts import from the same root: import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "${adapterPackage}"; non-modal anchored panel, trigger aria-haspopup/expanded/controls, Escape/outside closes and focus returns to the trigger.`,
    tooltip: `Tooltip parts import from the same root: import { Tooltip, TooltipTrigger, TooltipContent } from "${adapterPackage}"; short plain-text hint on hover/focus (press on React Native), role=tooltip + aria-describedby, never interactive or essential content.`,
    "hover-card": `HoverCard parts import from the same root: import { HoverCard, HoverCardTrigger, HoverCardContent } from "${adapterPackage}"; hover/focus preview with open/close delays (press on React Native); the trigger link/button must work without the card.`,
    sheet: `Sheet parts import from the same root: import { Sheet, SheetTrigger, SheetContent, SheetClose } from "${adapterPackage}"; modal edge panel (side top/bottom/left/right), title required, focus trap/return, Escape and overlay click close.`,
    drawer: `Drawer parts import from the same root: import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "${adapterPackage}"; modal bottom-first panel (side bottom/top/left/right), title required, focus trap/return; the drag handle is visual only, no swipe-to-dismiss yet.`,
  };
  if (overlayNotes[component.name]) notes.push(overlayNotes[component.name]);
  const formAdvancedNotes: Record<string, string> = {
    field: "Field wraps exactly one control and wires label/description/error (aria-describedby, aria-invalid, required, disabled) onto it; do not repeat the label inside the control.",
    "input-group": "InputGroup is a labelled group around one input; addons are aria-hidden unless labelled with prefixLabel/suffixLabel, and the input keeps its own accessible name from the visible label.",
    "input-otp": "InputOTP is ONE input (autocomplete one-time-code, numeric keyboard, paste fills all) over aria-hidden segment boxes; value/onValueChange or v-model, onComplete at full length — never one input per digit.",
    "native-select": "NativeSelect is a real native <select> on web (placeholder is the empty first option, never the label; disabled options stay visible); on React Native it is a combobox trigger opening a Modal radio option list.",
    slider: "Slider is native input[type=range] on web (arrows/Home/End native) and an adjustable Pressable on React Native (increment/decrement actions); always label it and pass unit/valueText so the announced value carries meaning.",
    "dropdown-menu": "DropdownMenu is an action menu (menu/menuitem, arrows/Home/End/type-ahead, Escape returns focus); items fire onSelect, destructive items say so in text. React Native opens a Modal menu panel.",
    select: "Select is a custom listbox (combobox + aria-activedescendant, grouped options); prefer NativeSelect for the platform picker. React Native opens a Modal radio option list.",
    table: "Table is native table semantics on web with a caption, scope=col headers and aria-sort on sortable columns; wide tables scroll in their wrapper. React Native is row/cell Views in a horizontal ScrollView.",
    pagination: "Pagination is a labelled nav of page controls built from paginationRange(page, totalPages); exactly one current page (aria-current), previous/next disable at the ends.",
    "scroll-area": "ScrollArea is a labelled, keyboard-focusable native scroll region with a styled scrollbar; set maxHeight/maxWidth and never nest scroll areas. React Native maps to ScrollView.",
  };
  if (formAdvancedNotes[component.name]) notes.push(formAdvancedNotes[component.name]);
  const navigationNotes: Record<string, string> = {
    "alert-dialog": `AlertDialog parts import from the same root: import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "${adapterPackage}"; title + description required, confirmLabel names the action (never "OK"), destructive variant plus explicit wording, cancel focused first, Escape cancels, backdrop does not dismiss. React Native renders a native Modal.`,
    "context-menu": `ContextMenu parts import from the same root: import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "${adapterPackage}"; label the trigger region with what the actions apply to, right-click/long-press/Shift+F10 opens, arrows/Home/End/type-ahead, Escape returns focus; actions must also be reachable without the context menu.`,
    menubar: `Menubar parts import from the same root: import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "${adapterPackage}"; menubar/menu roles, roving tabindex, ArrowLeft/ArrowRight move between menus, items fire onSelect. For site links use NavigationMenu instead.`,
    "navigation-menu": `NavigationMenu parts import from the same root: import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "${adapterPackage}"; labelled nav landmark, disclosure triggers aria-expanded, Escape closes, links remain real links (active = aria-current="page").`,
    "toggle-group": `ToggleGroupItem imports from the same root: import { ToggleGroup, ToggleGroupItem } from "${adapterPackage}"; label names the set, type single (string value) or multiple (string[]), aria-pressed items with roving tabindex/arrows on web, accessibilityState selected on React Native.`,
  };
  if (navigationNotes[component.name]) notes.push(navigationNotes[component.name]);
  const agentChatNotes: Record<string, string> = {
    attachment: `AttachmentList imports from the same root: import { Attachment, AttachmentList } from "${adapterPackage}"; name is the visible file name, sizeBytes/mimeType render type/size/status metadata as text, status ready/uploading (progress 0-100)/error, and onRemove/@remove renders a remove button labelled "Remove attachment <file name>" — omit it for read-only attachments.`,
    bubble: "Bubble is the visual surface inside Message: variant user/assistant/system/tool (user aligns end, others start), position single/first/middle/last groups consecutive bubbles; author/time/status belong to Message, and Bubble itself is never clickable.",
    message: `Message composes with Bubble from the same root: import { Message, Bubble } from "${adapterPackage}"; author is required, kind user/assistant/system/tool, time display text plus dateTime ISO, status sending/sent/delivered/read/failed/streaming as words (failed needs a retry button, streaming is aria-busy).`,
    "message-scroller": "MessageScroller is a role=log conversation viewport (label, maxHeight bound) — appended Message children announce politely, auto-scroll only while at the bottom, and the scroll-to-latest button returns readers from history; never append a log entry per streamed token. React Native maps to a polite-live-region ScrollView.",
    trace: "Trace is data-driven: steps=[{ id, label, status: pending/running/succeeded/failed/skipped, durationMs, description, detail }] with a summary line (x of y succeeded, failures, total duration) and expandable detail per step; expandedIds/onExpandedChange or v-model:expanded-ids, defaultExpandedIds uncontrolled. Never put secrets or full prompts in detail.",
  };
  if (agentChatNotes[component.name]) notes.push(agentChatNotes[component.name]);
  const feedbackNotes: Record<string, string> = {
    empty: `EmptyAction imports from the same root: import { Empty, EmptyAction } from "${adapterPackage}"; title is a real heading (headingLevel 2/3/4), description says why and what next, actionLabel + onAction/href (or action children) is the recovery button/link, role=status announces the empty result; variant default/outline, icon decorative.`,
    item: `Item parts import from the same root: import { Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from "${adapterPackage}"; ItemGroup is a real list, static items are plain content, href = real link and onClick/@click/onPress = real button (never both, secondary actions outside the main control), selected carries a Selected text cue, variants default/outline/muted, sizes sm/md/lg.`,
    marker: "Marker is inline state text: label always visible (never a colour-only dot), variant default/info/success/warning/danger only tints it, sizes sm/md, glyph decorative; use Badge for a standalone pill, Alert/Toast for messages.",
    direction: `DirectionProvider + useDirection import from the same root: import { DirectionProvider, useDirection } from "${adapterPackage}"; dir ltr/rtl sets the subtree direction (pair with lang), nested providers override locally, prefer logical inline-start/end styling. React Native: context + Yoga direction reflecting I18nManager.isRTL — it never calls I18nManager.forceRTL (app startup + reload decision).`,
    toast: `Toast parts import from the same root: import { ToastProvider, useToast, Toast, ToastViewport } from "${adapterPackage}"; mount one provider (position top/bottom-start/end, maxToasts default 3) and call toast({ title, description, variant, duration, actionLabel, onAction }); info/success polite status, warning/danger assertive alert, dismiss labelled "Dismiss notification: <title>", timer pauses on hover/focus, duration 0 is persistent, extras queue FIFO.`,
  };
  if (feedbackNotes[component.name]) notes.push(feedbackNotes[component.name]);
  const advancedInputNotes: Record<string, string> = {
    calendar: "Calendar is a month grid (role=grid, roving tabindex, arrows/Home/End/PageUp/PageDown, Enter selects) over ISO yyyy-mm-dd dates: value/onValueChange or v-model, month/onMonthChange or v-model:month, min/max/disabledDates, weekStartsOn 0/1, locale. React Native: >=44dp day Pressables with selected/disabled state and full-date labels.",
    carousel: "Carousel needs label naming the set and items=[{ id, title, description }] (renderItem/item slot for richer slides); index/onIndexChange or v-model:index, loop wraps, autoPlay ms is opt-in with a Pause button and pauses on hover/focus. Previous/next disable at the ends without loop; dots are roving-tabindex buttons. React Native: >=44dp controls, no swipe yet.",
    combobox: "Combobox is a filterable single-select (combobox input + listbox, aria-activedescendant, result-count live region): visible label required, options with value/label (+description/group/keywords), value/onValueChange or v-model; typed text matching no option never becomes a value. React Native: TextInput filter over radio Pressables.",
    command: `Command parts import from the same root: import { Command } from "${adapterPackage}"; title + items=[{ id, label, description, group, keywords, shortcut, disabled }] + onSelect/@select, triggerLabel for a built-in trigger or open/onOpenChange (v-model:open), shortcut enables Cmd/Ctrl+K on web. Modal dialog + combobox/listbox; every command must also be reachable outside the palette. React Native: Modal palette, Android back closes.`,
    resizable: `ResizablePanelGroup alias imports from the same root: import { Resizable } from "${adapterPackage}"; label + direction horizontal/vertical + panels=[{ id, label, description, defaultSize, minSize, maxSize }] in percent, sizes/onSizesChange or v-model:sizes. Handles are focusable separators (aria-valuenow percent, arrows/PageUp/PageDown/Home/End, pointer drag). React Native: adjustable Pressable handles with increment/decrement actions plus drag.`,
  };
  if (advancedInputNotes[component.name]) notes.push(advancedInputNotes[component.name]);
  const finalComponentNotes: Record<string, string> = {
    chart: "Chart needs title + data=[{ label, value, description }] (type bar/column, unit names the measure); the bars are aria-hidden decoration and a full data table with caption plus a highest/lowest summary always render — never colour-only, never remove the table. React Native: bar Views beside a text row per point.",
    "code-block": "CodeBlock takes the exact code string plus language (header label) and optional title/filename; pre/code is keyboard-scrollable, line numbers are aria-hidden, and the copy button announces Copied/failed. No syntax highlighting is bundled. React Native: selectable monospace Text, copy delegates to your onCopy (app owns its clipboard).",
    "data-table": "DataTable is data-driven: label (caption) + columns=[{ key, label, sortable, align }] + rows=[{ id, cells, keywords }]; sortable headers carry aria-sort, selectable adds checkbox selection with a Selected cue, searchable adds a labelled filter, pageSize adds pagination. Sort/selection/page are controlled (sort/selectedIds/page, Vue v-model:sort/selected-ids/page) or default* uncontrolled; sorting is client-side over the rows given. React Native: horizontal ScrollView of row Views, >=44dp sort/page/checkbox Pressables.",
    "date-picker": "DatePicker is the form field: visible label + native date input on web (platform picker and typing always work) with a Calendar toggle panel (aria-haspopup/expanded/controls, Escape closes); value/onValueChange or v-model are ISO yyyy-mm-dd, min/max/disabledDates constrain both routes, description/error/required follow the form contract. React Native: yyyy-mm-dd TextInput plus Calendar day Pressables.",
    questionnaire: "Questionnaire is stepped data: title + questions=[{ id, label, type: single|multiple|text, options, description, required, placeholder }]; one fieldset/legend per step, progress text + progressbar, Back/Next with required-step validation announced, answers/onAnswersChange (Vue v-model:answers, v-model:step) and onSubmit/@submit with the final answers. Scoring/branching belongs to the app. React Native: radio/checkbox Pressables >=44dp plus TextInput.",
    sidebar: "Sidebar is the nav landmark: label names it, groups=[{ id, label, items: [{ id, label, href, current, disabled, badge }] }], title/footer compose around the list; href items are real links, others buttons, exactly one current item gets aria-current=page plus a Current cue, collapsed/onCollapsedChange (Vue v-model:collapsed) keeps full accessible names. React Native: link/button Pressables >=44dp with selected state; no drawer/gesture behaviour bundled.",
  };
  if (finalComponentNotes[component.name]) notes.push(finalComponentNotes[component.name]);
  if (isNative) {
    notes.push(
      "No CSS imports on React Native — tokens are JS values via WrapcraftProvider / getNativeTokens.",
      "Accessibility uses RN props (accessibilityRole/Label/State), not ARIA attributes.",
    );
  }
  return {
    component: component.name,
    exportName: exportName(component.name),
    framework,
    adapterPackage,
    packages,
    installCommand: installCommand(pm, packages),
    importLine: `import { ${exportName(component.name)} } from "${adapterPackage}";`,
    cssImports: isNative ? [] : component.styles.map((s) => `import "${s}";`),
    setupSnippet: themeSnippet(framework, palette, mode),
    notes,
    executes: false,
  };
}

export interface InitPlan {
  framework: AdapterFramework;
  adapterPackage: string;
  config: WrapcraftConfig;
  packages: string[];
  installCommand: string;
  cssImports: string[];
  setupSnippet: string;
  steps: string[];
  executes: false;
}

export function planInit(input: {
  framework: Framework;
  packageManager?: PackageManager;
  palette?: string;
  mode?: ThemeMode;
}): InitPlan {
  const framework = assertAdapterFramework(input.framework);
  const config = defaultConfig(framework, input.palette, input.mode);
  const adapterPackage = adapterPackages[framework];
  const isNative = framework === "react-native";
  const packages = isNative ? [adapterPackage] : [adapterPackage, "@wrapcraft/tokens"];
  const cssImports = isNative ? [] : [`import "@wrapcraft/tokens/tokens.css";`];
  const steps = [
    `Install: ${installCommand(input.packageManager === undefined ? "npm" : validatePackageManager(input.packageManager), packages)}`,
    ...(isNative
      ? ["Wrap your app root in WrapcraftProvider (snippet below). No CSS imports on React Native."]
      : [
          "Import the token CSS once in your app entry: import \"@wrapcraft/tokens/tokens.css\"; (each component adds its own CSS via `wrapcraft add`).",
          `Set data-wc-palette="${config.palette}" and data-wc-mode="${config.mode}" on <html>.`,
        ]),
    `Add components: wrapcraft add button   (available: ${listComponents()
      .filter((c) => c.availableIn.includes(framework))
      .map((c) => c.name)
      .join(", ")})`,
    `Config written to ${configFileName} (framework, palette, mode, components).`,
  ];
  return {
    framework,
    adapterPackage,
    config,
    packages,
    installCommand: installCommand(input.packageManager === undefined ? "npm" : validatePackageManager(input.packageManager), packages),
    cssImports,
    setupSnippet: themeSnippet(framework, config.palette, config.mode),
    steps,
    executes: false,
  };
}
