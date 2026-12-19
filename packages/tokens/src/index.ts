export interface ThemeTokens { surface: string; surfaceRaised: string; text: string; muted: string; border: string; accent: string; onAccent: string; focus: string; }
export type ThemeMode = "light" | "dark";
export interface Palette { name: string; light: ThemeTokens; dark: ThemeTokens; }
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
export const paletteNames = Object.keys(palettes) as PaletteName[];
export const defaultPalette: PaletteName = "comfort-sage";
export function getTokens(palette: PaletteName = defaultPalette, mode: ThemeMode = "light"): ThemeTokens { return palettes[palette][mode]; }
const cssVar: Record<keyof ThemeTokens, string> = { surface: "--wc-surface", surfaceRaised: "--wc-surface-raised", text: "--wc-text", muted: "--wc-muted", border: "--wc-border", accent: "--wc-accent", onAccent: "--wc-on-accent", focus: "--wc-focus" };
export function tokensToCssVariables(tokens: ThemeTokens): Record<string, string> { return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [cssVar[k as keyof ThemeTokens], v])); }
export function themeSelector(palette: PaletteName, mode: ThemeMode): string { return `[data-wc-palette="${palette}"][data-wc-mode="${mode}"]`; }

/** Native (React Native) token export: plain JS values, no CSS variables or DOM. */
export interface NativeTokens extends ThemeTokens { danger: string; onDanger: string; success: string; onSuccess: string; warning: string; onWarning: string; }
export const dangerTokens: Record<ThemeMode, { danger: string; onDanger: string; success: string; onSuccess: string; warning: string; onWarning: string }> = {
  light: { danger: "#b3261e", onDanger: "#ffffff", success: "#1b6b3a", onSuccess: "#ffffff", warning: "#8a5a00", onWarning: "#ffffff" },
  dark: { danger: "#f2b8b5", onDanger: "#3a0d0b", success: "#8fd6a8", onSuccess: "#0d2b18", warning: "#f2cf8f", onWarning: "#33240a" },
};
export function getNativeTokens(palette: PaletteName = defaultPalette, mode: ThemeMode = "light"): NativeTokens {
  return { ...getTokens(palette, mode), ...dangerTokens[mode] };
}
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;
export const radius = { sm: 6, md: 10, lg: 16, full: 999 } as const;
export const fontSize = { sm: 14, md: 16, lg: 17, title: 18 } as const;
