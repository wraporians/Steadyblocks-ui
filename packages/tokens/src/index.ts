export interface PaletteTokens { surface: string; surfaceRaised: string; text: string; muted: string; border: string; accent: string; onAccent: string; focus: string; }
export interface StatusTokens { danger: string; onDanger: string; success: string; onSuccess: string; warning: string; onWarning: string; }
/** Full semantic contract, web and native alike: palette colours plus status colours. */
export interface ThemeTokens extends PaletteTokens, StatusTokens {}
export type ThemeMode = "light" | "dark";
export interface Palette { name: string; light: PaletteTokens; dark: PaletteTokens; }
export const palettes = {
  "comfort-sage": {
    "name": "Comfort Sage",
    "light": {
      "surface": "#f6fbf9",
      "surfaceRaised": "#ffffff",
      "text": "#182a22",
      "muted": "#4b6c5d",
      "border": "#cce0d7",
      "accent": "#268257",
      "onAccent": "#ffffff",
      "focus": "#268257"
    },
    "dark": {
      "surface": "#101e17",
      "surfaceRaised": "#192a22",
      "text": "#d9e8e1",
      "muted": "#9fbcae",
      "border": "#304b3e",
      "accent": "#4dcb90",
      "onAccent": "#10151c",
      "focus": "#4dcb90"
    }
  },
  "ocean-depth": {
    "name": "Ocean Depth",
    "light": {
      "surface": "#f6f9fb",
      "surfaceRaised": "#ffffff",
      "text": "#18232a",
      "muted": "#4b5f6c",
      "border": "#ccd8e0",
      "accent": "#3075a6",
      "onAccent": "#ffffff",
      "focus": "#3075a6"
    },
    "dark": {
      "surface": "#10181e",
      "surfaceRaised": "#19232a",
      "text": "#d9e2e8",
      "muted": "#9fb0bc",
      "border": "#303f4b",
      "accent": "#4d97cb",
      "onAccent": "#10151c",
      "focus": "#4d97cb"
    }
  },
  "indigo-studio": {
    "name": "Indigo Studio",
    "light": {
      "surface": "#f7f6fb",
      "surfaceRaised": "#ffffff",
      "text": "#19182a",
      "muted": "#4e4b6c",
      "border": "#cecce0",
      "accent": "#3a30a6",
      "onAccent": "#ffffff",
      "focus": "#3a30a6"
    },
    "dark": {
      "surface": "#11101e",
      "surfaceRaised": "#1a192a",
      "text": "#dad9e8",
      "muted": "#a19fbc",
      "border": "#32304b",
      "accent": "#8279da",
      "onAccent": "#10151c",
      "focus": "#8279da"
    }
  },
  "violet-dusk": {
    "name": "Violet Dusk",
    "light": {
      "surface": "#f9f6fb",
      "surfaceRaised": "#ffffff",
      "text": "#22182a",
      "muted": "#5d4b6c",
      "border": "#d7cce0",
      "accent": "#6f30a6",
      "onAccent": "#ffffff",
      "focus": "#6f30a6"
    },
    "dark": {
      "surface": "#17101e",
      "surfaceRaised": "#22192a",
      "text": "#e1d9e8",
      "muted": "#ae9fbc",
      "border": "#3e304b",
      "accent": "#9f65d2",
      "onAccent": "#10151c",
      "focus": "#9f65d2"
    }
  },
  "rosewood": {
    "name": "Rosewood",
    "light": {
      "surface": "#fbf6f8",
      "surfaceRaised": "#ffffff",
      "text": "#2a181d",
      "muted": "#6c4b54",
      "border": "#e0ccd1",
      "accent": "#a6304e",
      "onAccent": "#ffffff",
      "focus": "#a6304e"
    },
    "dark": {
      "surface": "#1e1014",
      "surfaceRaised": "#2a191d",
      "text": "#e8d9dd",
      "muted": "#bc9fa6",
      "border": "#4b3036",
      "accent": "#ce5573",
      "onAccent": "#10151c",
      "focus": "#ce5573"
    }
  },
  "terracotta": {
    "name": "Terracotta",
    "light": {
      "surface": "#fbf8f6",
      "surfaceRaised": "#ffffff",
      "text": "#2a1d18",
      "muted": "#6c544b",
      "border": "#e0d1cc",
      "accent": "#a65030",
      "onAccent": "#ffffff",
      "focus": "#a65030"
    },
    "dark": {
      "surface": "#1e1410",
      "surfaceRaised": "#2a1d19",
      "text": "#e8ddd9",
      "muted": "#bca79f",
      "border": "#4b3730",
      "accent": "#cb6f4d",
      "onAccent": "#10151c",
      "focus": "#cb6f4d"
    }
  },
  "amber-sand": {
    "name": "Amber Sand",
    "light": {
      "surface": "#fbf9f6",
      "surfaceRaised": "#ffffff",
      "text": "#2a2418",
      "muted": "#6c604b",
      "border": "#e0d9cc",
      "accent": "#926c2a",
      "onAccent": "#ffffff",
      "focus": "#926c2a"
    },
    "dark": {
      "surface": "#1e1910",
      "surfaceRaised": "#2a2319",
      "text": "#e8e2d9",
      "muted": "#bcb19f",
      "border": "#4b4130",
      "accent": "#cb9d4d",
      "onAccent": "#10151c",
      "focus": "#cb9d4d"
    }
  },
  "slate-mono": {
    "name": "Slate Mono",
    "light": {
      "surface": "#f6f8fb",
      "surfaceRaised": "#ffffff",
      "text": "#18202a",
      "muted": "#4b596c",
      "border": "#ccd4e0",
      "accent": "#5e6978",
      "onAccent": "#ffffff",
      "focus": "#5e6978"
    },
    "dark": {
      "surface": "#10161e",
      "surfaceRaised": "#19202a",
      "text": "#d9dfe8",
      "muted": "#9fabbc",
      "border": "#303b4b",
      "accent": "#7087a9",
      "onAccent": "#10151c",
      "focus": "#7087a9"
    }
  },
  "teal-lagoon": {
    "name": "Teal Lagoon",
    "light": {
      "surface": "#f6fbfb",
      "surfaceRaised": "#ffffff",
      "text": "#182a2a",
      "muted": "#4b6c6b",
      "border": "#cce0e0",
      "accent": "#257e7b",
      "onAccent": "#ffffff",
      "focus": "#257e7b"
    },
    "dark": {
      "surface": "#101e1d",
      "surfaceRaised": "#192a29",
      "text": "#d9e8e8",
      "muted": "#9fbcbb",
      "border": "#304b4a",
      "accent": "#4dcbc7",
      "onAccent": "#10151c",
      "focus": "#4dcbc7"
    }
  },
  "crimson-signal": {
    "name": "Crimson Signal",
    "light": {
      "surface": "#fbf6f7",
      "surfaceRaised": "#ffffff",
      "text": "#2a1819",
      "muted": "#6c4b4e",
      "border": "#e0ccce",
      "accent": "#a6303a",
      "onAccent": "#ffffff",
      "focus": "#a6303a"
    },
    "dark": {
      "surface": "#1e1011",
      "surfaceRaised": "#2a191a",
      "text": "#e8d9da",
      "muted": "#bc9fa1",
      "border": "#4b3032",
      "accent": "#cf5963",
      "onAccent": "#10151c",
      "focus": "#cf5963"
    }
  },
  "citrus-pop": {
    "name": "Citrus Pop",
    "light": {
      "surface": "#f9fbf6",
      "surfaceRaised": "#ffffff",
      "text": "#232a18",
      "muted": "#5f6c4b",
      "border": "#d8e0cc",
      "accent": "#5b7e25",
      "onAccent": "#ffffff",
      "focus": "#5b7e25"
    },
    "dark": {
      "surface": "#181e10",
      "surfaceRaised": "#232a19",
      "text": "#e2e8d9",
      "muted": "#b0bc9f",
      "border": "#404b30",
      "accent": "#99cb4d",
      "onAccent": "#10151c",
      "focus": "#99cb4d"
    }
  },
  "espresso": {
    "name": "Espresso",
    "light": {
      "surface": "#fbf8f6",
      "surfaceRaised": "#ffffff",
      "text": "#2a2018",
      "muted": "#6c5a4b",
      "border": "#e0d5cc",
      "accent": "#a2612f",
      "onAccent": "#ffffff",
      "focus": "#a2612f"
    },
    "dark": {
      "surface": "#1e1610",
      "surfaceRaised": "#2a2019",
      "text": "#e8dfd9",
      "muted": "#bcab9f",
      "border": "#4b3b30",
      "accent": "#cb844d",
      "onAccent": "#10151c",
      "focus": "#cb844d"
    }
  }
} as const satisfies Record<string, Palette>;
export type PaletteName = keyof typeof palettes;
/** Every palette that still resolves, curated first in docs/CLI/MCP listings. */
export const paletteNames = Object.keys(palettes) as PaletteName[];
/** The four palettes we design and document against. Distinct hues, no purple default. */
export const curatedPaletteNames = ["comfort-sage", "ocean-depth", "slate-mono", "terracotta"] as const satisfies readonly PaletteName[];
export type CuratedPaletteName = (typeof curatedPaletteNames)[number];
/**
 * Remaining palettes are hue rotations of the same formula. They keep working
 * (CSS selectors, getTokens, CLI/MCP validation) but are deprecated: do not
 * pick them for new work; removal is a future major-version decision.
 */
export const deprecatedPaletteNames = paletteNames.filter(
  (name) => !(curatedPaletteNames as readonly string[]).includes(name),
) as Exclude<PaletteName, CuratedPaletteName>[];
export const defaultPalette: PaletteName = "comfort-sage";

/** Status colours are mode-scoped, not palette-scoped, and AA-tested in both modes. */
export const statusTokens: Record<ThemeMode, StatusTokens> = {
  light: { danger: "#b3261e", onDanger: "#ffffff", success: "#1b6b3a", onSuccess: "#ffffff", warning: "#8a5a00", onWarning: "#ffffff" },
  dark: { danger: "#f2b8b5", onDanger: "#3a0d0b", success: "#8fd6a8", onSuccess: "#0d2b18", warning: "#f2cf8f", onWarning: "#33240a" },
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

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;
export const radius = { sm: 6, md: 10, lg: 16, full: 999 } as const;
export const fontSize = { sm: 14, md: 16, lg: 17, title: 18 } as const;

/**
 * Comfort axes: independent of palette/mode. Set data-wc-density,
 * data-wc-motion and data-wc-text-size on the same root as palette/mode,
 * or read the JS values with getComfortTokens (React Native).
 * Compact density is for dense desktop surfaces; touch targets stay at
 * comfortable (44px) or spacious.
 */
export type Density = "compact" | "comfortable" | "spacious";
export type Motion = "full" | "reduced" | "none";
export type TextSize = "standard" | "large" | "larger";
export interface ComfortAxes { density?: Density; motion?: Motion; textSize?: TextSize; }
export interface ComfortTokens {
  density: Density; motion: Motion; textSize: TextSize;
  controlHeight: number; controlPaddingInline: number; gap: number;
  motionDuration: number; motionDurationFast: number;
  fontScale: number; baseFontSize: number;
}
export const densityTokens: Record<Density, Pick<ComfortTokens, "controlHeight" | "controlPaddingInline" | "gap">> = {
  compact: { controlHeight: 36, controlPaddingInline: 12, gap: 8 },
  comfortable: { controlHeight: 44, controlPaddingInline: 16, gap: 12 },
  spacious: { controlHeight: 52, controlPaddingInline: 20, gap: 16 },
};
export const motionTokens: Record<Motion, Pick<ComfortTokens, "motionDuration" | "motionDurationFast">> = {
  full: { motionDuration: 200, motionDurationFast: 120 },
  reduced: { motionDuration: 80, motionDurationFast: 0 },
  none: { motionDuration: 0, motionDurationFast: 0 },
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
  return { "data-wc-density": c.density, "data-wc-motion": c.motion, "data-wc-text-size": c.textSize };
}

const cssVar: Record<keyof ThemeTokens, string> = {
  surface: "--wc-surface", surfaceRaised: "--wc-surface-raised", text: "--wc-text", muted: "--wc-muted",
  border: "--wc-border", accent: "--wc-accent", onAccent: "--wc-on-accent", focus: "--wc-focus",
  danger: "--wc-danger", onDanger: "--wc-on-danger", success: "--wc-success", onSuccess: "--wc-on-success",
  warning: "--wc-warning", onWarning: "--wc-on-warning",
};
/** Spacing/radius/font-size scales as CSS variables, mirroring tokens.css :root. */
export function scalesToCssVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(spacing)) vars[`--wc-spacing-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(radius)) vars[`--wc-radius-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(fontSize)) vars[`--wc-font-size-${k}`] = `${v}px`;
  return vars;
}
export function comfortToCssVariables(axes: ComfortAxes = {}): Record<string, string> {
  const c = getComfortTokens(axes);
  return {
    "--wc-control-height": `${c.controlHeight}px`,
    "--wc-control-padding-inline": `${c.controlPaddingInline}px`,
    "--wc-gap": `${c.gap}px`,
    "--wc-motion-duration": `${c.motionDuration}ms`,
    "--wc-motion-duration-fast": `${c.motionDurationFast}ms`,
    "--wc-font-scale": String(c.fontScale),
    "--wc-base-font-size": `${c.baseFontSize}px`,
  };
}
export function tokensToCssVariables(tokens: ThemeTokens, comfort?: ComfortAxes): Record<string, string> {
  const vars = Object.fromEntries(Object.entries(tokens).map(([k, v]) => [cssVar[k as keyof ThemeTokens], v]));
  return comfort ? { ...vars, ...comfortToCssVariables(comfort) } : vars;
}
export function themeSelector(palette: PaletteName, mode: ThemeMode): string { return `[data-wc-palette="${palette}"][data-wc-mode="${mode}"]`; }
