export interface PaletteTokens { surface: string; surfaceRaised: string; surfaceSunken: string; text: string; muted: string; border: string; borderStrong: string; accent: string; accentHover: string; onAccent: string; focus: string; }
export interface StatusTokens { danger: string; onDanger: string; success: string; onSuccess: string; warning: string; onWarning: string; info: string; onInfo: string; }
/** Full semantic contract, web and native alike: palette colours plus status colours. */
export interface ThemeTokens extends PaletteTokens, StatusTokens {}
export type ThemeMode = "light" | "dark";
export interface Palette { name: string; light: PaletteTokens; dark: PaletteTokens; }
export const palettes = {
  "level": {
    "name": "Level",
    "light": {
      "surface": "#f4f7f5",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e7eee9",
      "text": "#14201a",
      "muted": "#43564c",
      "border": "#c9d6ce",
      "borderStrong": "#6e8577",
      "accent": "#0e6b4a",
      "accentHover": "#0a563b",
      "onAccent": "#ffffff",
      "focus": "#0e6b4a",
    },
    "dark": {
      "surface": "#0d1512",
      "surfaceRaised": "#16211c",
      "surfaceSunken": "#090f0c",
      "text": "#e2ede6",
      "muted": "#a9bfb2",
      "border": "#2a3b32",
      "borderStrong": "#5f7a6a",
      "accent": "#3ecf8e",
      "accentHover": "#63dca4",
      "onAccent": "#06231a",
      "focus": "#3ecf8e",
    }
  },
  "harbour": {
    "name": "Harbour",
    "light": {
      "surface": "#f3f6f8",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e4ecf0",
      "text": "#12202a",
      "muted": "#3f5563",
      "border": "#c3d3dc",
      "borderStrong": "#64808f",
      "accent": "#0b5e7e",
      "accentHover": "#084c67",
      "onAccent": "#ffffff",
      "focus": "#0b5e7e",
    },
    "dark": {
      "surface": "#0b141a",
      "surfaceRaised": "#14212b",
      "surfaceSunken": "#070e13",
      "text": "#dfeaf1",
      "muted": "#a3bac8",
      "border": "#273c49",
      "borderStrong": "#567487",
      "accent": "#45b7de",
      "accentHover": "#6ac7e6",
      "onAccent": "#04222e",
      "focus": "#45b7de",
    }
  },
  "graphite": {
    "name": "Graphite",
    "light": {
      "surface": "#f5f6f7",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e8eaec",
      "text": "#16191d",
      "muted": "#454e57",
      "border": "#ced3d8",
      "borderStrong": "#707b86",
      "accent": "#232a32",
      "accentHover": "#11161b",
      "onAccent": "#ffffff",
      "focus": "#1d5fd1",
    },
    "dark": {
      "surface": "#101215",
      "surfaceRaised": "#1a1d21",
      "surfaceSunken": "#0a0b0d",
      "text": "#e6e9ec",
      "muted": "#adb6bf",
      "border": "#2e333a",
      "borderStrong": "#646f7a",
      "accent": "#e6e9ec",
      "accentHover": "#ffffff",
      "onAccent": "#14171b",
      "focus": "#7fb0f5",
    }
  },
  "kiln": {
    "name": "Kiln",
    "light": {
      "surface": "#f8f5f3",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efe8e3",
      "text": "#261814",
      "muted": "#5f463c",
      "border": "#ddcfc6",
      "borderStrong": "#93776a",
      "accent": "#a83a22",
      "accentHover": "#8c2f1b",
      "onAccent": "#ffffff",
      "focus": "#a83a22",
    },
    "dark": {
      "surface": "#17100d",
      "surfaceRaised": "#221814",
      "surfaceSunken": "#100a08",
      "text": "#f0e4dc",
      "muted": "#c4a99b",
      "border": "#3d2b23",
      "borderStrong": "#7d5f52",
      "accent": "#f08a5d",
      "accentHover": "#f5a37e",
      "onAccent": "#2e1206",
      "focus": "#f08a5d",
    }
  },
  "comfort-sage": {
    "name": "Level",
    "light": {
      "surface": "#f4f7f5",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e7eee9",
      "text": "#14201a",
      "muted": "#43564c",
      "border": "#c9d6ce",
      "borderStrong": "#6e8577",
      "accent": "#0e6b4a",
      "accentHover": "#0a563b",
      "onAccent": "#ffffff",
      "focus": "#0e6b4a",
    },
    "dark": {
      "surface": "#0d1512",
      "surfaceRaised": "#16211c",
      "surfaceSunken": "#090f0c",
      "text": "#e2ede6",
      "muted": "#a9bfb2",
      "border": "#2a3b32",
      "borderStrong": "#5f7a6a",
      "accent": "#3ecf8e",
      "accentHover": "#63dca4",
      "onAccent": "#06231a",
      "focus": "#3ecf8e",
    }
  },
  "ocean-depth": {
    "name": "Harbour",
    "light": {
      "surface": "#f3f6f8",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e4ecf0",
      "text": "#12202a",
      "muted": "#3f5563",
      "border": "#c3d3dc",
      "borderStrong": "#64808f",
      "accent": "#0b5e7e",
      "accentHover": "#084c67",
      "onAccent": "#ffffff",
      "focus": "#0b5e7e",
    },
    "dark": {
      "surface": "#0b141a",
      "surfaceRaised": "#14212b",
      "surfaceSunken": "#070e13",
      "text": "#dfeaf1",
      "muted": "#a3bac8",
      "border": "#273c49",
      "borderStrong": "#567487",
      "accent": "#45b7de",
      "accentHover": "#6ac7e6",
      "onAccent": "#04222e",
      "focus": "#45b7de",
    }
  },
  "slate-mono": {
    "name": "Graphite",
    "light": {
      "surface": "#f5f6f7",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e8eaec",
      "text": "#16191d",
      "muted": "#454e57",
      "border": "#ced3d8",
      "borderStrong": "#707b86",
      "accent": "#232a32",
      "accentHover": "#11161b",
      "onAccent": "#ffffff",
      "focus": "#1d5fd1",
    },
    "dark": {
      "surface": "#101215",
      "surfaceRaised": "#1a1d21",
      "surfaceSunken": "#0a0b0d",
      "text": "#e6e9ec",
      "muted": "#adb6bf",
      "border": "#2e333a",
      "borderStrong": "#646f7a",
      "accent": "#e6e9ec",
      "accentHover": "#ffffff",
      "onAccent": "#14171b",
      "focus": "#7fb0f5",
    }
  },
  "terracotta": {
    "name": "Kiln",
    "light": {
      "surface": "#f8f5f3",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efe8e3",
      "text": "#261814",
      "muted": "#5f463c",
      "border": "#ddcfc6",
      "borderStrong": "#93776a",
      "accent": "#a83a22",
      "accentHover": "#8c2f1b",
      "onAccent": "#ffffff",
      "focus": "#a83a22",
    },
    "dark": {
      "surface": "#17100d",
      "surfaceRaised": "#221814",
      "surfaceSunken": "#100a08",
      "text": "#f0e4dc",
      "muted": "#c4a99b",
      "border": "#3d2b23",
      "borderStrong": "#7d5f52",
      "accent": "#f08a5d",
      "accentHover": "#f5a37e",
      "onAccent": "#2e1206",
      "focus": "#f08a5d",
    }
  },
  "indigo-studio": {
    "name": "Indigo Studio",
    "light": {
      "surface": "#f7f6fb",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e5e3ef",
      "text": "#19182a",
      "muted": "#4e4b6c",
      "border": "#cecce0",
      "borderStrong": "#4e4b6c",
      "accent": "#3a30a6",
      "accentHover": "#302788",
      "onAccent": "#ffffff",
      "focus": "#3a30a6",
    },
    "dark": {
      "surface": "#11101e",
      "surfaceRaised": "#1a192a",
      "surfaceSunken": "#0b0a14",
      "text": "#dad9e8",
      "muted": "#a19fbc",
      "border": "#32304b",
      "borderStrong": "#a19fbc",
      "accent": "#8279da",
      "accentHover": "#9891e1",
      "onAccent": "#10151c",
      "focus": "#8279da",
    }
  },
  "violet-dusk": {
    "name": "Violet Dusk",
    "light": {
      "surface": "#f9f6fb",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#eae3ef",
      "text": "#22182a",
      "muted": "#5d4b6c",
      "border": "#d7cce0",
      "borderStrong": "#5d4b6c",
      "accent": "#6f30a6",
      "accentHover": "#5b2788",
      "onAccent": "#ffffff",
      "focus": "#6f30a6",
    },
    "dark": {
      "surface": "#17101e",
      "surfaceRaised": "#22192a",
      "surfaceSunken": "#0f0a14",
      "text": "#e1d9e8",
      "muted": "#ae9fbc",
      "border": "#3e304b",
      "borderStrong": "#ae9fbc",
      "accent": "#9f65d2",
      "accentHover": "#b081da",
      "onAccent": "#10151c",
      "focus": "#9f65d2",
    }
  },
  "rosewood": {
    "name": "Rosewood",
    "light": {
      "surface": "#fbf6f8",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efe3e6",
      "text": "#2a181d",
      "muted": "#6c4b54",
      "border": "#e0ccd1",
      "borderStrong": "#6c4b54",
      "accent": "#a6304e",
      "accentHover": "#882740",
      "onAccent": "#ffffff",
      "focus": "#a6304e",
    },
    "dark": {
      "surface": "#1e1014",
      "surfaceRaised": "#2a191d",
      "surfaceSunken": "#140a0d",
      "text": "#e8d9dd",
      "muted": "#bc9fa6",
      "border": "#4b3036",
      "borderStrong": "#bc9fa6",
      "accent": "#ce5573",
      "accentHover": "#d7748c",
      "onAccent": "#10151c",
      "focus": "#ce5573",
    }
  },
  "amber-sand": {
    "name": "Amber Sand",
    "light": {
      "surface": "#fbf9f6",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efebe3",
      "text": "#2a2418",
      "muted": "#6c604b",
      "border": "#e0d9cc",
      "borderStrong": "#6c604b",
      "accent": "#926c2a",
      "accentHover": "#785922",
      "onAccent": "#ffffff",
      "focus": "#926c2a",
    },
    "dark": {
      "surface": "#1e1910",
      "surfaceRaised": "#2a2319",
      "surfaceSunken": "#14100a",
      "text": "#e8e2d9",
      "muted": "#bcb19f",
      "border": "#4b4130",
      "borderStrong": "#bcb19f",
      "accent": "#cb9d4d",
      "accentHover": "#d4af6d",
      "onAccent": "#10151c",
      "focus": "#cb9d4d",
    }
  },
  "teal-lagoon": {
    "name": "Teal Lagoon",
    "light": {
      "surface": "#f6fbfb",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#e3efef",
      "text": "#182a2a",
      "muted": "#4b6c6b",
      "border": "#cce0e0",
      "borderStrong": "#4b6c6b",
      "accent": "#257e7b",
      "accentHover": "#1e6765",
      "onAccent": "#ffffff",
      "focus": "#257e7b",
    },
    "dark": {
      "surface": "#101e1d",
      "surfaceRaised": "#192a29",
      "surfaceSunken": "#0a1413",
      "text": "#d9e8e8",
      "muted": "#9fbcbb",
      "border": "#304b4a",
      "borderStrong": "#9fbcbb",
      "accent": "#4dcbc7",
      "accentHover": "#6dd4d1",
      "onAccent": "#10151c",
      "focus": "#4dcbc7",
    }
  },
  "crimson-signal": {
    "name": "Crimson Signal",
    "light": {
      "surface": "#fbf6f7",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efe3e5",
      "text": "#2a1819",
      "muted": "#6c4b4e",
      "border": "#e0ccce",
      "borderStrong": "#6c4b4e",
      "accent": "#a6303a",
      "accentHover": "#882730",
      "onAccent": "#ffffff",
      "focus": "#a6303a",
    },
    "dark": {
      "surface": "#1e1011",
      "surfaceRaised": "#2a191a",
      "surfaceSunken": "#140a0b",
      "text": "#e8d9da",
      "muted": "#bc9fa1",
      "border": "#4b3032",
      "borderStrong": "#bc9fa1",
      "accent": "#cf5963",
      "accentHover": "#d8777f",
      "onAccent": "#10151c",
      "focus": "#cf5963",
    }
  },
  "citrus-pop": {
    "name": "Citrus Pop",
    "light": {
      "surface": "#f9fbf6",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#eaefe3",
      "text": "#232a18",
      "muted": "#5f6c4b",
      "border": "#d8e0cc",
      "borderStrong": "#5f6c4b",
      "accent": "#5b7e25",
      "accentHover": "#4b671e",
      "onAccent": "#ffffff",
      "focus": "#5b7e25",
    },
    "dark": {
      "surface": "#181e10",
      "surfaceRaised": "#232a19",
      "surfaceSunken": "#10140a",
      "text": "#e2e8d9",
      "muted": "#b0bc9f",
      "border": "#404b30",
      "borderStrong": "#b0bc9f",
      "accent": "#99cb4d",
      "accentHover": "#abd46d",
      "onAccent": "#10151c",
      "focus": "#99cb4d",
    }
  },
  "espresso": {
    "name": "Espresso",
    "light": {
      "surface": "#fbf8f6",
      "surfaceRaised": "#ffffff",
      "surfaceSunken": "#efe8e3",
      "text": "#2a2018",
      "muted": "#6c5a4b",
      "border": "#e0d5cc",
      "borderStrong": "#6c5a4b",
      "accent": "#a2612f",
      "accentHover": "#855027",
      "onAccent": "#ffffff",
      "focus": "#a2612f",
    },
    "dark": {
      "surface": "#1e1610",
      "surfaceRaised": "#2a2019",
      "surfaceSunken": "#140e0a",
      "text": "#e8dfd9",
      "muted": "#bcab9f",
      "border": "#4b3b30",
      "borderStrong": "#bcab9f",
      "accent": "#cb844d",
      "accentHover": "#d49a6d",
      "onAccent": "#10151c",
      "focus": "#cb844d",
    }
  }
} as const satisfies Record<string, Palette>;
export type PaletteName = keyof typeof palettes;
/** Every palette that still resolves, curated first in docs/CLI/MCP listings. */
export const paletteNames = Object.keys(palettes) as PaletteName[];
/**
 * The four palettes we design and document against (audit 2026-12-27):
 * Level (spruce on cool stone, default), Harbour (petrol), Graphite
 * (ink accent, blue focus), Kiln (fired clay). Each has its own neutrals;
 * contrast receipts are generated to docs/contrast-receipts.md.
 */
export const curatedPaletteNames = ["level", "harbour", "graphite", "kiln"] as const satisfies readonly PaletteName[];
export type CuratedPaletteName = (typeof curatedPaletteNames)[number];
/** Pre-rename curated names, kept as aliases of the new palettes for one release. */
export const paletteAliases = { "comfort-sage": "level", "ocean-depth": "harbour", "slate-mono": "graphite", "terracotta": "kiln" } as const satisfies Partial<Record<PaletteName, CuratedPaletteName>>;
/**
 * Aliases plus the eight earlier hue-rotation palettes. They keep working
 * (CSS selectors, getTokens, CLI/MCP validation) but are deprecated: do not
 * pick them for new work; removal is a future major-version decision.
 */
export const deprecatedPaletteNames = paletteNames.filter(
  (name) => !(curatedPaletteNames as readonly string[]).includes(name),
) as Exclude<PaletteName, CuratedPaletteName>[];
export const defaultPalette: PaletteName = "level";

/** Status colours are mode-scoped, not palette-scoped, and AA-tested in both modes. */
export const statusTokens: Record<ThemeMode, StatusTokens> = {
  light: { danger: "#b3261e", onDanger: "#ffffff", success: "#14663a", onSuccess: "#ffffff", warning: "#7a4d00", onWarning: "#ffffff", info: "#0b5e7e", onInfo: "#ffffff" },
  dark: { danger: "#f2b8b5", onDanger: "#3a0d0b", success: "#8fd6a8", onSuccess: "#0d2b18", warning: "#f2cf8f", onWarning: "#33240a", info: "#9bd3ec", onInfo: "#062a3a" },
};
/** @deprecated Use statusTokens. Kept so existing imports keep working. */
export const dangerTokens = statusTokens;

export function getTokens(palette: PaletteName = defaultPalette, mode: ThemeMode = "light"): ThemeTokens {
  return { ...palettes[palette][mode], ...statusTokens[mode] };
}
/** @deprecated ThemeTokens now includes status colours; use getTokens. */
export type NativeTokens = ThemeTokens;
/** @deprecated Use getTokens; native and web share one contract. */
export function getNativeTokens(palette: PaletteName = defaultPalette, mode: ThemeMode = "light"): ThemeTokens {
  return getTokens(palette, mode);
}

/** 4px spacing scale (half steps included). CSS: --sb-space-* (density-scaled). */
export const space = { 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 4.5: 18, 5: 20, 5.5: 22, 6: 24, 7: 28, 8: 32, 9: 36, 10: 40, 12: 48, 14: 56, 16: 64 } as const;
/** @deprecated Use `space`. Kept so existing imports keep working. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;
/** Three radius steps with jobs: small (checkbox/kbd/tags), control (buttons/inputs), surface (cards/menus/dialogs). */
export const radius = { small: 4, control: 8, surface: 12, full: 999, sm: 4, md: 8, lg: 12 } as const;
export const fontSize = { sm: 14, md: 16, lg: 17, title: 18 } as const;
/** Type scale in px at standard text size; CSS --sb-text-* multiplies by --sb-font-scale. */
export const typeScale = { display: 44, h1: 32, h2: 24, h3: 18, title: 20, body: 16, small: 14, caption: 13, code: 14 } as const;
export const elevation = {
  overlay: "0 8px 24px rgb(0 0 0 / .14), 0 2px 6px rgb(0 0 0 / .10)",
  modal: "0 24px 64px rgb(0 0 0 / .22)",
} as const;

/**
 * Comfort axes: independent of palette/mode. Set data-sb-density,
 * data-sb-motion and data-sb-text-size on the same root as palette/mode,
 * or read the JS values with getComfortTokens (React Native).
 * Compact density is for dense desktop surfaces; touch targets stay at
 * comfortable (44px) or spacious. Component CSS consumes these tokens;
 * scripts/check-comfort-css.mjs fails CI on hard-coded values.
 */
export type Density = "compact" | "comfortable" | "spacious";
export type Motion = "full" | "reduced" | "none";
export type TextSize = "standard" | "large" | "larger";
export interface ComfortAxes { density?: Density; motion?: Motion; textSize?: TextSize; }
export interface ComfortTokens {
  density: Density; motion: Motion; textSize: TextSize;
  controlHeight: number; controlPaddingInline: number; gap: number; densityScale: number;
  motionDuration: number; motionDurationFast: number; motionDurationSlow: number;
  fontScale: number; baseFontSize: number;
}
export const densityTokens: Record<Density, Pick<ComfortTokens, "controlHeight" | "controlPaddingInline" | "gap" | "densityScale">> = {
  compact: { controlHeight: 36, controlPaddingInline: 12, gap: 8, densityScale: 0.875 },
  comfortable: { controlHeight: 44, controlPaddingInline: 16, gap: 12, densityScale: 1 },
  spacious: { controlHeight: 52, controlPaddingInline: 20, gap: 16, densityScale: 1.25 },
};
export const motionTokens: Record<Motion, Pick<ComfortTokens, "motionDuration" | "motionDurationFast" | "motionDurationSlow">> = {
  full: { motionDuration: 200, motionDurationFast: 120, motionDurationSlow: 320 },
  reduced: { motionDuration: 80, motionDurationFast: 0, motionDurationSlow: 120 },
  none: { motionDuration: 0, motionDurationFast: 0, motionDurationSlow: 0 },
};
export const textSizeTokens: Record<TextSize, Pick<ComfortTokens, "fontScale" | "baseFontSize">> = {
  standard: { fontScale: 1, baseFontSize: 16 },
  large: { fontScale: 1.125, baseFontSize: 18 },
  larger: { fontScale: 1.25, baseFontSize: 20 },
};
export const defaultComfort: Required<ComfortAxes> = { density: "comfortable", motion: "full", textSize: "standard" };
export function getComfortTokens(axes: ComfortAxes = {}): ComfortTokens {
  const density = axes.density ?? defaultComfort.density;
  const motion = axes.motion ?? defaultComfort.motion;
  const textSize = axes.textSize ?? defaultComfort.textSize;
  return { density, motion, textSize, ...densityTokens[density], ...motionTokens[motion], ...textSizeTokens[textSize] };
}
export function comfortAttributes(axes: ComfortAxes = {}): Record<string, string> {
  const c = getComfortTokens(axes);
  return { "data-sb-density": c.density, "data-sb-motion": c.motion, "data-sb-text-size": c.textSize };
}

const cssVar: Record<keyof ThemeTokens, string> = {
  surface: "--sb-surface", surfaceRaised: "--sb-surface-raised", surfaceSunken: "--sb-surface-sunken",
  text: "--sb-text", muted: "--sb-muted", border: "--sb-border", borderStrong: "--sb-border-strong",
  accent: "--sb-accent", accentHover: "--sb-accent-hover", onAccent: "--sb-on-accent", focus: "--sb-focus",
  danger: "--sb-danger", onDanger: "--sb-on-danger", success: "--sb-success", onSuccess: "--sb-on-success",
  warning: "--sb-warning", onWarning: "--sb-on-warning", info: "--sb-info", onInfo: "--sb-on-info",
};
/** Spacing/radius/type scales as CSS variables, mirroring tokens.css :root. */
export function scalesToCssVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(space)) vars[`--sb-space-${k.replace(".", "-")}`] = `calc(${v}px * var(--sb-density-scale, 1))`;
  for (const [k, step] of Object.entries({ xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 })) vars[`--sb-spacing-${k}`] = `var(--sb-space-${step})`;
  for (const [k, v] of Object.entries(radius)) vars[`--sb-radius-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(fontSize)) vars[`--sb-font-size-${k}`] = `calc(${v}px * var(--sb-font-scale, 1))`;
  for (const [k, v] of Object.entries(typeScale)) vars[`--sb-text-${k}`] = `calc(${v / 16}rem * var(--sb-font-scale, 1))`;
  vars["--sb-elevation-overlay"] = elevation.overlay;
  vars["--sb-elevation-modal"] = elevation.modal;
  return vars;
}
export function comfortToCssVariables(axes: ComfortAxes = {}): Record<string, string> {
  const c = getComfortTokens(axes);
  return {
    "--sb-control-height": `${c.controlHeight}px`,
    "--sb-control-height-sm": `${c.controlHeight - 8}px`,
    "--sb-control-height-lg": `${c.controlHeight + 8}px`,
    "--sb-control-padding-inline": `${c.controlPaddingInline}px`,
    "--sb-gap": `${c.gap}px`,
    "--sb-density-scale": String(c.densityScale),
    "--sb-motion-fast": `${c.motionDurationFast}ms`,
    "--sb-motion-base": `${c.motionDuration}ms`,
    "--sb-motion-slow": `${c.motionDurationSlow}ms`,
    "--sb-motion-duration": `${c.motionDuration}ms`,
    "--sb-motion-duration-fast": `${c.motionDurationFast}ms`,
    "--sb-font-scale": String(c.fontScale),
    "--sb-base-font-size": `${c.baseFontSize}px`,
  };
}
export function tokensToCssVariables(tokens: ThemeTokens, comfort?: ComfortAxes): Record<string, string> {
  const vars = Object.fromEntries(Object.entries(tokens).map(([k, v]) => [cssVar[k as keyof ThemeTokens], v]));
  return comfort ? { ...vars, ...comfortToCssVariables(comfort) } : vars;
}
export function themeSelector(palette: PaletteName, mode: ThemeMode): string { return `[data-sb-palette="${palette}"][data-sb-mode="${mode}"]`; }
